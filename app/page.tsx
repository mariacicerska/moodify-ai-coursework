
"use client";

import { useState, type FormEvent } from "react";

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

const moodLabels: Record<string, string> = {
  happy: "Щасливий",
  sad: "Сумний",
  stressed: "У стресі",
  motivated: "Мотивований",
  calm: "Спокійний",
  tired: "Втомлений",
  anxious: "Тривожний",
};

const energyLabels: Record<string, string> = {
  low: "Низька",
  medium: "Середня",
  high: "Висока",
};

function MoodifyForm() {
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecommendationResult | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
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
    <div className="form-area">
      <form
        onSubmit={handleSubmit}
        className="composer-card"
        aria-busy={loading}
      >
        <div className="composer-heading">
          <div>
            <span className="card-kicker">01 / YOUR MOOD</span>
            <h3>Як ти зараз почуваєшся?</h3>
            <p>Поділися своїми думками — ми підберемо музику під твій стан.</p>
          </div>
          <div className="composer-icon" aria-hidden="true">✳</div>
        </div>

        <div className="field-group">
          <label htmlFor="description">Опиши свій настрій</label>
          <textarea
            id="description"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Наприклад: Я втомилася після насиченого дня, хочу розслабитися і трохи побути наодинці..."
            required
            maxLength={2000}
          />
          <div className="field-meta">
            <span>Не потрібно підбирати правильні слова</span>
            <span>{description.length}/2000</span>
          </div>
        </div>

        <div className="field-group genre-field">
          <label htmlFor="genre">
            Бажаний музичний жанр
            <span className="optional-label">НЕОБОВ'ЯЗКОВО</span>
          </label>
          <input
            id="genre"
            type="text"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="Наприклад: pop, ambient, classical..."
          />
        </div>

        <div className="composer-footer">
          <div className="privacy-note">
            <span className="privacy-dot" />
            AI проаналізує твій опис
          </div>

          <button
            type="submit"
            disabled={loading || !description.trim()}
            className="submit-button"
          >
            {loading ? (
              <>
                <span className="loading-spinner" />
                Аналізуємо...
              </>
            ) : (
              <>
                Отримати рекомендації
                <span className="button-arrow">↗</span>
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="error-card" role="alert">
          <span className="error-icon">!</span>
          <div>
            <strong>Не вдалося отримати рекомендації</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {result && (
        <section className="results-section" aria-live="polite">
          <div className="results-heading">
            <div>
              <span className="card-kicker">02 / YOUR RESULTS</span>
              <h2>Твій музичний настрій</h2>
            </div>
            <span className="result-status">
              <span className="privacy-dot" />
              Аналіз завершено
            </span>
          </div>

          {result.analysis && (
            <div className="analysis-card">
              <div className="analysis-main">
                <span className="analysis-caption">ВИЗНАЧЕНИЙ НАСТРІЙ</span>
                <h3>
                  {moodLabels[result.analysis.mood.toLowerCase()] ||
                    result.analysis.mood}
                </h3>
                <p>{result.message || "Ми підібрали музику відповідно до твого стану."}</p>
              </div>

              <div className="analysis-details">
                <div>
                  <span>Жанр</span>
                  <strong>{result.analysis.genre}</strong>
                </div>
                <div>
                  <span>Рівень енергії</span>
                  <strong>
                    {energyLabels[result.analysis.energy.toLowerCase()] ||
                      result.analysis.energy}
                  </strong>
                </div>
              </div>
            </div>
          )}

          <div className="recommendations-heading">
            <div>
              <span className="card-kicker">03 / YOUR SOUNDTRACK</span>
              <h3>Музика для тебе</h3>
            </div>
            <span className="track-count">
              {result.recommendations?.length || 0} треків
            </span>
          </div>

          {!result.recommendations ||
          result.recommendations.length === 0 ? (
            <div className="empty-results">
              Не вдалося знайти відповідні треки в каталозі. Спробуй інший опис
              настрою або жанр.
            </div>
          ) : (
            <div className="tracks-grid">
              {result.recommendations.map((track, index) => (
                <article
                  key={`${track.title}-${track.artist}-${index}`}
                  className="track-card"
                >
                  <div className={`track-art track-art-${index % 3}`}>
                    <span className="track-art-symbol">♫</span>
                    <span className="track-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="track-info">
                    <span className="track-label">РЕКОМЕНДОВАНИЙ ТРЕК</span>
                    <h4>{track.title}</h4>
                    <p>{track.artist}</p>
                    <div className="track-tags">
                      <span>{track.genre}</span>
                      <span>{energyLabels[track.energy.toLowerCase()] || track.energy}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="app-shell">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />

      <div className="page-container">
        <header className="topbar">
          <a className="brand" href="/" aria-label="Moodify AI головна">
            <span className="brand-mark">♫</span>
            <span>
              Moodify<span className="brand-ai"> AI</span>
            </span>
          </a>

          <div className="topbar-label">
            <span className="privacy-dot" />
            YOUR PERSONAL MUSIC SPACE
          </div>
        </header>

        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              YOUR MOOD. YOUR MUSIC.
            </div>

            <h1>
              Музика, що
              <br />
              <span>відчуває</span> тебе.
            </h1>

            <p className="hero-description">
              Кожен настрій має власне звучання. Розкажи, що відчуваєш, а
              Moodify AI знайде музику саме для цього моменту.
            </p>

            <div className="hero-note">
              <span className="hero-note-icon">✧</span>
              Не просто слухай. Відчувай.
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />

            <div className="sound-disc">
              <div className="disc-core">
                <span>♫</span>
              </div>
            </div>

            <div className="visualizer">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className="floating-note note-one">♪</div>
            <div className="floating-note note-two">♫</div>
            <div className="art-caption">SOUND IS A FEELING</div>
          </div>
        </section>

        <section className="workspace">
          <div className="section-intro">
            <div>
              <span className="section-number">01 — DISCOVER</span>
              <h2>Знайди своє звучання</h2>
            </div>
            <p>Кілька слів про твій стан — і ми подбаємо про саундтрек.</p>
          </div>

          <MoodifyForm />
        </section>

        <footer className="footer">
          <a className="footer-brand" href="/">
            Moodify AI<span>®</span>
          </a>
          <p>Створено, щоб кожен настрій мав власний саундтрек.</p>
          <span className="footer-year">AI-POWERED MUSIC EXPERIENCE</span>
        </footer>
      </div>
    </main>
  );
}
