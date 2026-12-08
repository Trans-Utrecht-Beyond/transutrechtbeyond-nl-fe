import { StrapiImage as StrapiImageData } from "../../io";
import { fixAssetURL } from "../../utils";
import * as c from "./styled";

type Props = {
  image: StrapiImageData;
  className?: string;
  size?: string;
};

export default function StrapiImage({ image, className = "", size }: Props) {
  const formats = Object.entries(image.formats ?? {})
    .filter(([key]) => size === undefined || key === size)
    .map(([, format]) => format)
    .sort((a, b) => a.size - b.size);

  return (
    <picture className={className}>
      {formats.map((format) => (
        <source
          media={size ? "" : `(max-width:${format.width}px)`}
          srcSet={fixAssetURL(format.url)}
          key={format.url}
        />
      ))}
      <c.Image src={fixAssetURL(image.url)} alt={image.alternativeText ?? ""} />
    </picture>
  );
}
