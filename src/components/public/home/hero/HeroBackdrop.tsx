import Image from "next/image";
import { HeroScene } from "./HeroScene";

/**
 * Hero backdrop (v21): dark woven fabric filling the whole first
 * screen, the chalk-and-thread scene drawn across it. An owner
 * photograph, when set, sits deep under the fabric as faint texture
 * only — the scene stays the hero. No split layout, no side image.
 */
export function HeroBackdrop({ image, alt }: { image: string | null; alt: string }) {
  return (
    <div className="absolute inset-0" aria-hidden>
      <div className="hero-fabric absolute inset-0" />
      {image && (
        <Image
          src={image}
          alt={alt}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-[0.16] mix-blend-luminosity"
        />
      )}
      <HeroScene />
      {/* vignette + legibility wash, strongest behind the copy */}
      <div className="absolute inset-0 bg-[radial-gradient(90%_75%_at_50%_42%,transparent_0%,rgba(10,18,32,0.55)_78%,rgba(10,18,32,0.88)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-ink to-transparent" />
    </div>
  );
}
