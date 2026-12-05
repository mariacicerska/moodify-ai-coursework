
"use client";

import { useState } from "react";

export const COURSE_TITLE = "Moodify AI";

export const COURSE_SUBTITLE =
  "Персоналізовані музичні рекомендації на основі аналізу настрою за допомогою ШІ.";

export const TASK_HINT =
  "Опиши свій настрій, щоб отримати музичні рекомендації від AI-агента.";

interface RecommendationResult {
  analysis?: {
    mood: string;
    genre: string;
    energy: string;
    description: string;
  };
  recommendations?: Array<{
    title: string;
    artist: string;
    mood: string;
    genre: string;
    energy: string;
  }>;
  message?: string;
}

function MoodifyForm() {
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecommendationResult | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: description.trim(),
          ...(genre.trim() ? { preferredGenre: genre.trim() } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          data?.details
            ? `${data.error}: ${JSON.stringify(data.details)}`
            : data?.error || `Помилка запиту: ${response.status}`,
        );
        return;
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Невідома мережева помилка",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-5"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="description"
            className="block text-sm font-medium text-neutral-300"
          >
            Як ти зараз почуваєшся?
          </label>
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Наприклад: Я втомився після насиченого дня і хочу трохи розслабитися..."
            required
            className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="genre"
            className="block text-sm font-medium text-neutral-300"
          >
            Бажаний жанр (необов&apos;язково)
          </label>
          <input
            id="genre"
            type="text"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="Наприклад: ambient, pop, classical"
            className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !description.trim()}
          className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-neutral-700 text-neutral-950 disabled:text-neutral-400 font-semibold text-sm transition cursor-pointer"
        >
          {loading ? "Агент аналізує твій настрій..." : "Отримати рекомендації"}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-200">
          <strong>Помилка:</strong> {error}
        </div>
      )}

      {result && (
        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-emerald-400">
            Результат аналізу
          </h2>

          {result.analysis && (
            <div className="space-y-2 text-sm text-neutral-300">
              <p>Настрій: {result.analysis.mood}</p>
              <p>Жанр: {result.analysis.genre}</p>
              <p>Енергія: {result.analysis.energy}</p>
            </div>
          )}

          {result.message && (
            <p className="text-sm text-neutral-200">{result.message}</p>
          )}

          {result.recommendations && (
            <div className="space-y-3">
              <h3 className="font-semibold text-white">Рекомендовані треки</h3>
              {result.recommendations.length === 0 ? (
                <p className="text-sm text-neutral-400">
                  Не вдалося знайти відповідні треки в каталозі.
                </p>
              ) : (
                result.recommendations.map((track, index) => (
                  <div
                    key={`${track.title}-${track.artist}-${index}`}
                    className="rounded-lg border border-neutral-800 bg-neutral-950 p-4"
                  >
                    <p className="font-medium text-white">{track.title}</p>
                    <p className="text-sm text-neutral-400">{track.artist}</p>
                    <p className="text-xs text-neutral-500 mt-1">
                      {track.genre} · {track.energy}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      )}
    </>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="space-y-2 border-b border-neutral-800 pb-6">
          <p className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Moodify AI • Локальна модель Ollama
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            {COURSE_TITLE}
          </h1>

          <p className="text-sm text-neutral-400">{COURSE_SUBTITLE}</p>
          <p className="text-sm text-neutral-400">{TASK_HINT}</p>

          <p className="text-sm text-neutral-400">
            Опиши свій стан, а AI-агент проаналізує його та підбере музику.
          </p>

          <p className="text-xs text-neutral-500">
            Перевірка стану сервера: /api/health
          </p>
        </header>

        <MoodifyForm />
      </div>
    </main>
  );
}

