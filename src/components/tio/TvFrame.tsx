import Snow from "./Snow";

/**
 * The TV's background, snow and connection notice. Everything should fit;
 * on an odd window size it scrolls, so no button is ever out of reach.
 */
export default function TvFrame({
  waiting,
  offline,
  children,
}: {
  waiting: boolean;
  offline: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative isolate flex h-[100svh] flex-col overflow-x-hidden overflow-y-auto px-[4vw] py-[3vh]">
      <Snow />
      {waiting && !offline && <p className="m-auto text-4xl">Connectant...</p>}
      {children}
      {offline && (
        <p role="status" className="absolute inset-x-0 bottom-0 bg-[#8c2318] py-3 text-center text-2xl">
          Sense connexió. Ho tornem a provar...
        </p>
      )}
    </div>
  );
}
