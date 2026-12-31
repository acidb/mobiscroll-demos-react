import { Eventcalendar, getJson, setOptions, Toast /* localeImport */ } from '@mobiscroll/react';
import { useCallback, useMemo, useRef, useState } from 'react';

setOptions({
  // themeJs,
  // localeJs
});

function App() {
  const [myEvents, setEvents] = useState([]);
  const [isToastOpen, setToastOpen] = useState(false);
  const lastRequest = useRef(0);

  const myView = useMemo(
    () => ({
      scheduler: { type: 'day' },
    }),
    [],
  );

  const handleCloseToast = useCallback(() => {
    setToastOpen(false);
  }, []);

  const handlePageLoading = useCallback((args) => {
    const request = ++lastRequest.current;
    const year = args.month.getFullYear();
    const month = args.month.getMonth();
    const day = args.firstDay.getDate();

    getJson('https://node.mobiscroll.com/trial/weeklyevents/?year=' + year + '&month=' + month + '&day=' + day, (data) => {
      // Skip outdated answers: only the last request counts
      if (request !== lastRequest.current) {
        return;
      }

      const newEvents = [];

      for (const value of data) {
        newEvents.push({
          start: value.start,
          end: value.end || '',
          allDay: value.allDay,
          title: value.title,
          color: value.color,
        });
      }

      setEvents(newEvents);
      setToastOpen(true);
    });
  }, []);

  return (
    <>
      <Eventcalendar
        // drag
        data={myEvents}
        view={myView}
        onPageLoading={handlePageLoading}
      />
      <Toast message="New events loaded" isOpen={isToastOpen} onClose={handleCloseToast} />
    </>
  );
}

export default App;
