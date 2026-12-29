import { getCatalog } from "@/features/bundle-builder/api/get-catalog";
import { BundleBuilder } from "@/features/bundle-builder/components/bundle-builder";

export default async function Page() {
  return <BundleBuilder catalog={await getCatalog()} />;
}
