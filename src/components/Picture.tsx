import { pictures, type PictureName } from '../content/pictures.ts';
import { files, PHONE } from '../lib/pictures.ts';

type Props = {
  name: PictureName;
  /** What it shows, for people who can't see it. Empty for decoration. */
  alt: string;
  /** How wide it is on the page, in the words of the sizes attribute. The browser picks a file with it. */
  sizes: string;
  /** Another picture for phones. */
  phone?: { name: PictureName; sizes: string };
  className?: string;
  /** The part that stays visible when the frame cuts the picture, as in "40% 60%". */
  focus?: string;
  /** now: at the top of the page. first: the one people wait for. Others load when they come near. */
  when?: 'first' | 'now' | 'near';
};

export function Picture({ name, alt, sizes, phone, className, focus, when = 'near' }: Props) {
  const { width, height } = pictures[name];
  return (
    <picture>
      {phone && <source media={PHONE} type="image/avif" srcSet={files(phone.name)} sizes={phone.sizes} />}
      <source type="image/avif" srcSet={files(name)} sizes={sizes} />
      <img
        src={`/pictures/${name}.webp?v=${pictures[name].v}`}
        alt={alt}
        width={width}
        height={height}
        className={className}
        style={focus ? { objectPosition: focus } : undefined}
        loading={when === 'near' ? 'lazy' : undefined}
        fetchPriority={when === 'first' ? 'high' : undefined}
        decoding="async"
      />
    </picture>
  );
}
