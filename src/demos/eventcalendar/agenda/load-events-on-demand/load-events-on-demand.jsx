import { Eventcalendar, getJson, setOptions, Toast /* localeImport */ } from '@mobiscroll/react';
import { useCallback, useMemo, useRef, useState } from 'react';
import './load-events-on-demand.css';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const [myEvents, setEvents] = useState([]);
  const [isToastOpen, setToastOpen] = useState(false);
  const lastRequest = useRef(0);

  const myView = useMemo(() => ({ agenda: { type: 'month' } }), []);

  const handleToastClose = useCallback(() => {
    setToastOpen(false);
  }, []);

  const handlePageLoading = useCallback((args) => {
    const request = ++lastRequest.current;
    const year = args.month.getFullYear();
    const month = args.month.getMonth();

    getJson('https://node.mobiscroll.com/trial/monthlyevents/?year=' + year + '&month=' + month + '&vers=5', (events) => {
      // Skip outdated answers: only the last request counts
      if (request !== lastRequest.current) {
        return;
      }

      setEvents(events);
      setToastOpen(true);
    });
  }, []);

  return (
    <>
      <Eventcalendar data={myEvents} view={myView} onPageLoading={handlePageLoading} />
      <Toast message="New events loaded" isOpen={isToastOpen} onClose={handleToastClose} />
    </>
  );
}

export default App;
