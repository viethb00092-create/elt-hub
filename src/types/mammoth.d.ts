declare module "mammoth/mammoth.browser" {
  const mammoth: {
    convertToHtml: (
      input: { arrayBuffer: ArrayBuffer },
      options?: Record<string, unknown>,
    ) => Promise<{ value: string; messages: unknown[] }>;
    images: {
      imgElement: (
        fn: (image: {
          contentType: string;
          read: (encoding: string) => Promise<string>;
        }) => Promise<Record<string, string>>,
      ) => unknown;
    };
  };
  export default mammoth;
}