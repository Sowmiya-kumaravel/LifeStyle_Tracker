"use client";

import Image from "next/image";
import { useId, useRef, useState, useTransition } from "react";
import { revealGift, saveGiftClaim } from "./gift-actions";
import { GiftCelebration } from "./gift-celebration";

type PrizeDetails = { title: string; photo: string };
export type Gift = { key: string; module: string; requirement: string; open: boolean; claimed: PrizeDetails | null };

export function GiftBoxes({ gifts, preview, compact = false }: { gifts: Gift[]; preview: number | null; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const [selected, setSelected] = useState<string | null>(null);
  const [prize, setPrize] = useState<PrizeDetails | null>(null);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const [pending, startTransition] = useTransition();
  const gift = gifts.find(({ key }) => key === selected);
  const giftBoxes = gifts.filter(({ claimed }) => !claimed);

  function openGift({ key, claimed }: Gift) {
    setSelected(key);
    setPrize(claimed);
    setNotice(undefined);
    dialog.current?.showModal();
    if (claimed) return;
    startTransition(async () => {
      const result = await revealGift(key, preview);
      if (result.title !== undefined) setPrize(result);
      else setNotice({ text: result.error, error: true });
    });
  }

  function updateClaim(key: string, claimed: boolean) {
    setNotice(undefined);
    startTransition(async () => {
      const result = await saveGiftClaim(key, claimed);
      setNotice(result.error !== undefined ? { text: result.error, error: true } : { text: result.message });
    });
  }

  const boxes = giftBoxes.length > 0 && (
    <ul className={`prizes${compact ? " prizes-compact" : ""}`} aria-label="Gift boxes">
      {giftBoxes.map((gift) => {
        const requirement = `${!compact ? `${gift.module} · ` : ""}${gift.requirement}`;
        return (
          <li key={gift.key} className={gift.open ? "unlocked" : "locked"}>
            {gift.open ? (
              <button type="button" className="gift-card" aria-haspopup="dialog" disabled={pending}
                onClick={() => openGift(gift)}>
                <span className="gift-icon" aria-hidden="true">🎁</span>
                <span className="gift-copy">
                  <strong>Unlocked · Open gift</strong>
                  <small>{requirement}</small>
                </span>
              </button>
            ) : (
              <div className="gift-card">
                <span className="gift-icon" aria-hidden="true">🎁</span>
                <div className="gift-copy"><strong>How to unlock</strong><small>{requirement}</small></div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
  const claimedGifts = gifts.flatMap((gift) => gift.claimed ? [{ gift, prize: gift.claimed }] : []);

  return (
    <>
      {compact ? boxes : (
        <div className="prize-shelf">
          <section className="panel" aria-labelledby="gift-heading">
            <div className="section-heading">
              <h2 id="gift-heading">Gift boxes</h2>
              <span>{giftBoxes.filter(({ open }) => open).length} available to claim</span>
            </div>
            {boxes || <p className="detail">All gifts have been claimed.</p>}
          </section>
          <section className="panel" aria-labelledby="claimed-heading">
            <div className="section-heading">
              <h2 id="claimed-heading">Claimed gifts</h2>
              <span>{claimedGifts.length} claimed</span>
            </div>
            {claimedGifts.length ? (
              <ul className="prizes" aria-label="Claimed gifts">
                {claimedGifts.map(({ gift, prize }) => (
                  <li key={gift.key} className="unlocked">
                    <button type="button" className="gift-card" aria-haspopup="dialog" disabled={pending}
                      onClick={() => openGift(gift)}>
                      <Image className="claimed-gift-photo" src={prize.photo} alt="" width={384} height={512} unoptimized />
                      <span className="gift-copy">
                        <strong>{prize.title}</strong>
                        <small>Earned for: {gift.module} · {gift.requirement}</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="detail">{preview === null ? "No gifts claimed yet." : "Open your real Prize Shelf to see claimed gifts."}</p>}
          </section>
        </div>
      )}
      <dialog ref={dialog} className="gift-dialog" aria-labelledby={heading}>
        {prize && <GiftCelebration />}
        <div className="gift-dialog-content">
          <h2 id={heading}>{prize ? "Congratulations!" : "Gift box"}</h2>
          {prize ? (
            <>
              <p>You unlocked <strong>{prize.title}</strong>!</p>
              <Image className="gift-photo" src={prize.photo} alt="" width={384} height={512} unoptimized />
              {gift && (
                <label className="gift-claim">
                  <input type="checkbox" checked={gift.claimed !== null} disabled={pending || preview !== null || (!gift.open && !gift.claimed)}
                    onChange={(event) => updateClaim(gift.key, event.currentTarget.checked)} />
                  <span><strong>Prize claimed</strong><small>{preview !== null ? "Preview only" : pending ? "Saving…" : gift.claimed ? "Claimed" : "Not claimed"}</small></span>
                </label>
              )}
            </>
          ) : pending && <p role="status">Opening your gift…</p>}
          {notice && <p role={notice.error ? "alert" : "status"} className={notice.error ? "error-text" : "detail"}>{notice.text}</p>}
          <form method="dialog"><button className="gift-dialog-close">Close</button></form>
        </div>
      </dialog>
    </>
  );
}
