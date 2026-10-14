import type { StaticImageData } from "next/image";

import CatImage from "@/src/assets/character/img_char_cat.png";
import ChickenImage from "@/src/assets/character/img_char_chicken.png";
import DeerImage from "@/src/assets/character/img_char_deer.png";
import DogImage from "@/src/assets/character/img_char_dog.png";
import FishImage from "@/src/assets/character/img_char_fish.png";
import FoxImage from "@/src/assets/character/img_char_fox.png";
import GiraffeImage from "@/src/assets/character/img_char_giraffe.png";
import GooseImage from "@/src/assets/character/img_char_goose.png";
import RabbitImage from "@/src/assets/character/img_char_rabbit.png";
import TurtleImage from "@/src/assets/character/img_char_seaturtle.png";
import SnailImage from "@/src/assets/character/img_char_snail.png";
import TortoiseImage from "@/src/assets/character/img_char_tortoise.png";

const PERSONA_CHARACTER_IMAGE_MAP: Record<string, StaticImageData> = {
  강아지: DogImage,
  거위: GooseImage,
  고양이: CatImage,
  기린: GiraffeImage,
  달팽이: SnailImage,
  닭: ChickenImage,
  금붕어: FishImage,
  바다거북: TurtleImage,
  사슴: DeerImage,
  육지거북: TortoiseImage,
  여우: FoxImage,
  토끼: RabbitImage,
};

/** Resolves the same persona artwork for the result page and link preview. */
export function getPersonaCharacterImage(personaName: string): StaticImageData {
  const normalizedName = personaName.trim().replace(/\s/g, "");

  return (
    Object.entries(PERSONA_CHARACTER_IMAGE_MAP).find(([keyword]) =>
      normalizedName.includes(keyword),
    )?.[1] ?? TurtleImage
  );
}
