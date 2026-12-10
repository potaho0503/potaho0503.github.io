import { SectionBanner } from "./section-banner";

type Props = {
  tag?: string;
  title: string;
  description?: string;
  image?: string;
  position?: string;
};

export function PageHeading({ title, description, image, position }: Props) {
  return <SectionBanner title={title} description={description} image={image} position={position}/>;
}
