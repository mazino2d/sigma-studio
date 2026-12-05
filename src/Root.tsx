import { Composition, getStaticFiles, Still, staticFile, type CalculateMetadataFunction } from "remotion";
import { BrandAvatar, BrandBanner, BrandCover } from "./Brand";
import { Episode, type EpisodeProps } from "./Episode";
import type { Format, Timeline } from "./schema";
import { fps, sizes } from "./theme";

// One composition per built episode and format: <id>-portrait, <id>-landscape.
// An episode appears here once scripts/build.ts has written its timeline.
const builtEpisodes = getStaticFiles()
  .map((file) => /^build\/([^/]+)\/timeline\.json$/.exec(file.name)?.[1])
  .filter((id): id is string => Boolean(id));

const calculateMetadata: CalculateMetadataFunction<EpisodeProps> = async ({ props }) => {
  const timeline: Timeline = await fetch(staticFile(`build/${props.id}/timeline.json`)).then((r) => r.json());
  return {
    durationInFrames: Math.ceil((timeline.durationMs / 1000) * fps),
    props: { ...props, timeline },
  };
};

export const Root = () => (
  <>
    <Still id="brand-avatar" component={BrandAvatar} width={800} height={800} />
    <Still id="brand-banner" component={BrandBanner} width={2560} height={1440} defaultProps={{ handle: "@sigma.mazino2d" }} />
    <Still id="brand-cover" component={BrandCover} width={1640} height={624} />
    {builtEpisodes.flatMap((id) =>
      (["portrait", "landscape"] as Format[]).map((format) => (
        <Composition
          key={`${id}-${format}`}
          id={`${id}-${format}`}
          component={Episode}
          fps={fps}
          width={sizes[format].width}
          height={sizes[format].height}
          durationInFrames={1}
          defaultProps={{ id, format, timeline: null }}
          calculateMetadata={calculateMetadata}
        />
      )),
    )}
  </>
);
