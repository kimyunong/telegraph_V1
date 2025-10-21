interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string;
    // 여기에 다른 VITE_ 변수들도 선언 가능
}
interface ImportMeta {
    readonly env: ImportMetaEnv;
}