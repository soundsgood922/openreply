import { prisma } from "@/lib/db/client";
import {
  createInstagramContext,
  hasInstagramCredentials,
  getUserMedia,
  type InstagramMedia,
} from "@/lib/instagram/provider";

/**
 * Any feed post counts as "the next post": a reel, a single photo or video, or
 * a carousel. Only stories are left out; they expire and are not commented on
 * the same way, and the account's media list does not normally include them.
 */
function isFeedPost(media: InstagramMedia): boolean {
  return media.media_product_type !== "STORY";
}

export type AttachNextReelResult = {
  checked: number;
  bound: number;
  failedAccounts: number;
};

/**
 * Bind each pending "next post" campaign to the earliest post (reel, photo or
 * carousel) published after it was created. The names still say "reel" because
 * the feature started as reels-only; the column is pendingNextReel.
 *
 * Kept outside the HTTP route so the long-running worker can
 * run the same check on every comment-poll interval.
 */
export async function attachPendingNextReels(): Promise<AttachNextReelResult> {
  const pending = await prisma.automation.findMany({
    where: { pendingNextReel: true },
    include: { instagramAccount: true },
  });

  // Group by connected account so we fetch each account's media only once.
  const byAccount = new Map<
    string,
    {
      account: (typeof pending)[number]["instagramAccount"];
      automations: typeof pending;
    }
  >();
  for (const automation of pending) {
    const key = automation.instagramAccountId;
    const entry = byAccount.get(key);
    if (entry) entry.automations.push(automation);
    else
      byAccount.set(key, {
        account: automation.instagramAccount,
        automations: [automation],
      });
  }

  let checked = 0;
  let bound = 0;
  const failures: string[] = [];

  for (const { account, automations } of byAccount.values()) {
    checked += automations.length;
    if (!account || !hasInstagramCredentials(account)) continue;

    let posts: InstagramMedia[];
    try {
      const context = await createInstagramContext(account);
      const media = await getUserMedia({ context, limit: 25 });
      posts = media
        .filter(isFeedPost)
        .sort(
          (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
    } catch (error) {
      failures.push(account.id);
      console.error("[attach-next-reel] media fetch failed", account.id, error);
      continue;
    }

    for (const automation of automations) {
      // The "next" post = the earliest one published after the campaign was created.
      const nextPost = posts.find(
        (post) => new Date(post.timestamp) > automation.createdAt
      );
      if (!nextPost) continue;

      await prisma.automation.update({
        where: { id: automation.id },
        data: {
          postId: nextPost.id,
          postUrl: nextPost.permalink ?? null,
          pendingNextReel: false,
        },
      });
      bound += 1;
    }
  }

  return { checked, bound, failedAccounts: failures.length };
}
