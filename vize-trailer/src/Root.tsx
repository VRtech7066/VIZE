import { Composition } from "remotion";
import { VizeTrailer, vizeTrailerSchema, calculateVizeMetadata } from "./VizeTrailer";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VizeTrailer"
        component={VizeTrailer}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
        schema={vizeTrailerSchema}
        defaultProps={{
          headline: "Stop negotiating in the DMs.",
          logo: "Vize",
          ctaLabel: "Accept & Open Deal Room",
        }}
        calculateMetadata={calculateVizeMetadata}
      />
    </>
  );
};
