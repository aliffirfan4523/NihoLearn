const base =
  "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[10px] border-[1.5px] border-main px-[18px] py-2 text-[16px] font-bold leading-tight disabled:cursor-default disabled:opacity-60";

export const button = {
  main: `${base} bg-main text-on-main hover:bg-main-hover`,
  second: `${base} bg-paper text-main hover:bg-tint`,
};
