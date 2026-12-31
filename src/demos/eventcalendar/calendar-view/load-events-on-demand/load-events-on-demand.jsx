import { Eventcalendar, getJson, setOptions, Toast /* localeImport */ } from '@mobiscroll/react';
import { useCallback, useMemo, useRef, useState } from 'react';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const [events, setEvents] = useState([]);
  const [isToastOpen, setToastOpen] = useState(false);
  const lastRequest = useRef(0);

  const myView = useMemo(() => ({ calendar: { labels: true } }), []);

  const handleToastClose = useCallback(() => {
    setToastOpen(false);
  }, []);

  const handlePageLoading = useCallback((args) => {
    const request = ++lastRequest.current;
    const year = args.month.getFullYear();
    const month = args.month.getMonth();

    getJson('https://node.mobiscroll.com/trial/monthlyevents/?year=' + year + '&month=' + month + '&vers=5', (data) => {
      // Skip outdated answers: only the last request counts
      if (request !== lastRequest.current) {
        return;
      }

      setEvents(data);
      setToastOpen(true);
    });
  }, []);

  return (
    <>
      <Eventcalendar
        // drag
        data={events}
        view={myView}
        onPageLoading={handlePageLoading}
      />
      <Toast message="New events loaded" isOpen={isToastOpen} onClose={handleToastClose} />
    </>
  );
}

export default App;
