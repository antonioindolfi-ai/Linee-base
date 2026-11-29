import { useCallback, useEffect, useMemo, useState } from 'react';
import { config } from './config';
import { it } from './i18n/it';
import { ipipNeo120 } from './data/instrument';
import normsFile from './data/norms.json';
import type { NormsFile } from './lib/norms';
import { InstructionsScreen } from './screens/InstructionsScreen';
import { IntroScreen } from './screens/IntroScreen';
import { QuestionnaireScreen } from './screens/QuestionnaireScreen';
import { ReportScreen } from './screens/ReportScreen';
import {
  answer,
  back,
  goTo,
  isComplete,
  isPristine,
  newSession,
  next,
  sessionItems,
  setOmitO6,
  type Session,
} from './lib/session';
import { clearAllData, loadSession, saveSession, storageAvailable } from './lib/storage';
import type { Likert } from './lib/types';

const instrument = ipipNeo120;
const items = instrument.items;
const normSets = (normsFile as NormsFile).sets;
const blank = () => newSession(instrument.id, instrument.version, config.omitFacetO6);

export function App() {
  const [session, setSession] = useState<Session>(() => loadSession(instrument.id) ?? blank());
  const [storageOk] = useState(storageAvailable);

  const [notice, setNotice] = useState<string | null>(null);

  // Persist only sessions with some content: a pristine session (intro, no answers) is not
  // written, so after «Cancella i miei dati» the storage stays empty.
  useEffect(() => {
    if (isPristine(session)) clearAllData();
    else saveSession(session);
  }, [session]);

  const list = useMemo(() => sessionItems(items, session), [session]);
  const answered = list.filter((i) => session.responses[i.n] !== undefined).length;
  const completed = isComplete(items, session);

  const onAnswer = useCallback(
    (n: number, v: Likert, ms: number) => setSession((s) => answer(s, n, v, ms)),
    [],
  );
  const onNext = useCallback(() => setSession((s) => next(items, s)), []);
  const onBack = useCallback(() => setSession((s) => back(s)), []);

  const restart = useCallback(() => {
    if (window.confirm(it.intro.restartConfirm)) {
      clearAllData();
      setSession({ ...blank(), omitFacetO6: session.omitFacetO6 });
    }
  }, [session.omitFacetO6]);

  const eraseAll = useCallback(() => {
    clearAllData();
    setSession(blank());
    setNotice(it.intro.erased);
  }, []);

  let content;
  switch (session.screen) {
    case 'intro':
      content = (
        <IntroScreen
          omitO6={session.omitFacetO6}
          canChangeO6={answered === 0}
          onToggleO6={(v) => setSession((s) => setOmitO6(items, s, v))}
          progress={{ done: answered, total: list.length }}
          completed={completed}
          onStart={() => {
            setNotice(null);
            setSession((s) => goTo(s, 'instructions'));
          }}
          onResume={() => setSession((s) => goTo(s, 'questions'))}
          onRestart={restart}
          onViewReport={() => setSession((s) => goTo(s, 'report'))}
          instrument={instrument}
          onImport={(s) => setSession(s)}
          notice={notice}
        />
      );
      break;
    case 'instructions':
      content = (
        <InstructionsScreen
          onBegin={() => setSession((s) => goTo(s, 'questions'))}
          onBack={onBack}
        />
      );
      break;
    case 'questions': {
      const item = list[session.index];
      if (!item) {
        content = null;
        break;
      }
      content = (
        <QuestionnaireScreen
          key={item.n}
          item={item}
          position={session.index + 1}
          total={list.length}
          value={session.responses[item.n]}
          autoAdvanceMs={config.autoAdvanceMs}
          storageOk={storageOk}
          onAnswer={onAnswer}
          onNext={onNext}
          onBack={onBack}
        />
      );
      break;
    }
    case 'report':
      content = completed ? (
        <ReportScreen
          instrument={instrument}
          session={session}
          normSets={normSets}
          onRestart={restart}
          onErase={eraseAll}
          onImport={(s) => setSession(s)}
        />
      ) : null;
      break;
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Vai al contenuto
      </a>
      <main id="main" className="main">
        {content ?? <IntroFallback onHome={() => setSession((s) => goTo(s, 'intro'))} />}
      </main>
    </div>
  );
}

function IntroFallback({ onHome }: { onHome: () => void }) {
  return (
    <section className="screen">
      <p>Qualcosa non torna nei dati salvati.</p>
      <button type="button" className="btn btn--primary" onClick={onHome}>
        Torna all’inizio
      </button>
    </section>
  );
}
