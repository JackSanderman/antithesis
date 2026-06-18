export function SkeletonLine({ w = '100%', h = 12 }: { w?: string; h?: number }) {
  return <div className="skeleton" style={{ width: w, height: h }} aria-hidden="true" />;
}

// A loading placeholder shaped like a verdict slip so the layout never jumps.
export default function SlipSkeleton() {
  return (
    <div className="border border-rule bg-bone p-5">
      <div className="mb-4 flex items-center justify-between">
        <SkeletonLine w="120px" h={10} />
        <SkeletonLine w="64px" h={10} />
      </div>
      <SkeletonLine w="90%" h={18} />
      <div className="mt-5 grid grid-cols-[1fr_auto_1fr] gap-4">
        <div className="space-y-2">
          <SkeletonLine w="100%" />
          <SkeletonLine w="80%" />
          <SkeletonLine w="92%" />
        </div>
        <div className="skeleton" style={{ width: 3, height: '100%' }} aria-hidden="true" />
        <div className="space-y-2">
          <SkeletonLine w="100%" />
          <SkeletonLine w="86%" />
          <SkeletonLine w="74%" />
        </div>
      </div>
    </div>
  );
}
