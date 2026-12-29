"use client";

// Backend geçici olarak yanıt veremediğinde gösterilir (bkz. utils/backendResult.js).
// Eskiden bu durumda var olan yazılar "Sayfa Bulunamadı" (404) gösteriyordu.
import { useEffect, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

const TEXT = {
  tr: {
    title: "Sayfa şu anda yüklenemedi",
    body: "Geçici bir sorun oluştu. İçerik yerinde duruyor; birkaç saniye sonra tekrar deneyin.",
    retry: "Tekrar Dene",
    retrying: "Yükleniyor…",
    home: "Ana Sayfaya Dön",
  },
  en: {
    title: "This page could not be loaded",
    body: "A temporary problem occurred. The content is still there; please try again in a few seconds.",
    retry: "Try Again",
    retrying: "Loading…",
    home: "Back to Home",
  },
};

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const params = useParams();
  const lang = params?.lang === "en" ? "en" : "tr";
  const t = TEXT[lang];
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#002c54] via-[#003d73] to-[#001a33] text-white px-4 py-20 text-center">
      <div className="mb-8">
        <Image
          src="/images/onlylogo.png"
          alt="KAPDEM"
          width={100}
          height={100}
          priority
        />
      </div>

      <h1 className="text-3xl md:text-4xl font-bold mt-4 mb-3">{t.title}</h1>

      <p className="text-base md:text-lg text-gray-300 max-w-xl mb-10 leading-relaxed">
        {t.body}
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          type="button"
          onClick={retry}
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-[#b61e24] hover:bg-[#d42329] disabled:opacity-70 text-white font-semibold rounded-lg transition-colors duration-200 shadow-lg"
        >
          {isPending ? t.retrying : t.retry}
        </button>
        <Link
          href={`/${lang}`}
          className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-lg border border-white/30 backdrop-blur-sm transition-all duration-200"
        >
          {t.home}
        </Link>
      </div>
    </div>
  );
}
