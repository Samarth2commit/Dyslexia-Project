export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading study page"
      className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-8 space-y-6 animate-pulse"
    >
      <div className="h-8 w-56 rounded-2xl bg-[#E7D8C3]" />
      <div className="h-40 w-full rounded-[28px] bg-[#F8F1E5] border border-[#DCC9B0]" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="h-36 rounded-[24px] bg-[#F8F1E5] border border-[#DCC9B0]" />
        <div className="h-36 rounded-[24px] bg-[#F8F1E5] border border-[#DCC9B0]" />
        <div className="h-36 rounded-[24px] bg-[#F8F1E5] border border-[#DCC9B0]" />
      </div>
    </div>
  );
}
