import { beforeEach, describe, expect, it, vi } from "vitest";

const findMany = vi.fn();
const update = vi.fn();
const getUserMedia = vi.fn();

vi.mock("@/lib/db/client", () => ({
  prisma: { automation: { findMany, update } },
}));

vi.mock("@/lib/instagram/provider", () => ({
  createInstagramContext: vi.fn(async () => ({})),
  hasInstagramCredentials: vi.fn(() => true),
  getUserMedia,
}));

const { attachPendingNextReels } = await import("@/lib/automation/attach-next-reel");

const createdAt = new Date("2026-12-01T00:00:00Z");

function pendingCampaign() {
  return {
    id: "auto-1",
    createdAt,
    instagramAccountId: "acct-1",
    instagramAccount: { id: "acct-1" },
  };
}

describe("attachPendingNextReels", () => {
  beforeEach(() => {
    findMany.mockReset();
    update.mockReset();
    getUserMedia.mockReset();
    findMany.mockResolvedValue([pendingCampaign()]);
  });

  it("binds a photo or carousel post, not only reels", async () => {
    getUserMedia.mockResolvedValue([
      { id: "old-reel", media_product_type: "REELS", timestamp: "2026-11-30T00:00:00Z" },
      { id: "carousel", media_product_type: "FEED", timestamp: "2026-12-02T00:00:00Z", permalink: "https://ig/p/c" },
      { id: "later-reel", media_product_type: "REELS", timestamp: "2026-12-03T00:00:00Z" },
    ]);

    const result = await attachPendingNextReels();

    expect(result.bound).toBe(1);
    expect(update).toHaveBeenCalledWith({
      where: { id: "auto-1" },
      data: { postId: "carousel", postUrl: "https://ig/p/c", pendingNextReel: false },
    });
  });

  it("waits when nothing was published after the campaign was created", async () => {
    getUserMedia.mockResolvedValue([
      { id: "old-post", media_product_type: "FEED", timestamp: "2026-11-30T00:00:00Z" },
    ]);

    const result = await attachPendingNextReels();

    expect(result.bound).toBe(0);
    expect(update).not.toHaveBeenCalled();
  });

  it("skips stories", async () => {
    getUserMedia.mockResolvedValue([
      { id: "story", media_product_type: "STORY", timestamp: "2026-12-02T00:00:00Z" },
      { id: "reel", media_product_type: "REELS", timestamp: "2026-12-04T00:00:00Z" },
    ]);

    await attachPendingNextReels();

    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ postId: "reel" }) })
    );
  });
});
