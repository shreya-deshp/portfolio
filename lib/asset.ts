/** Site root for files in /public. The static preview build sets this to ''. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_ASSET_BASE ?? '/'}${path}`;
