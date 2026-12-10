import type { EntryFieldTypes } from "contentful";
import { contentfulClient } from "~/lib/contentful";

interface FeatureFlagsSkeleton {
  contentTypeId: "featureFlags";
  fields: {
    id: EntryFieldTypes.Text;
    value: EntryFieldTypes.Text;
  };
}

export async function getFeatureFlag(featureFlagId: string): Promise<string | null> {
  const response = await contentfulClient.getEntries<FeatureFlagsSkeleton>({
    content_type: "featureFlags",
    "fields.id": featureFlagId,
    limit: 1,
  });

  const featureFlag = response.items.at(0);
  if (!featureFlag) {
    return null;
  }

  return featureFlag.fields.value;
}
