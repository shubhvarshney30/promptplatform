import Image from "next/image";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <div className="flex flex-col items-center justify-center gap-4">
        <Image src="/logo.svg" alt="Logo" width={100} height={100} />
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Welcome to PromptGo
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Get started with your personalized AI prompt experience
        </p>
      </div>
    </div>
  );
}
