import { Eventcalendar, getJson, setOptions /* localeImport */ } from '@mobiscroll/react';
import { useEffect, useMemo, useState } from 'react';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const [myEvents, setEvents] = useState([]);

  const myView = useMemo(
    () => ({
      agenda: {
        type: 'month',
        showEmptyDays: true,
      },
    }),
    [],
  );

  useEffect(() => {
    getJson('https://node.mobiscroll.com/trial/timeline-events/', (events) => {
      setEvents(events);
    });
  }, []);

  return <Eventcalendar data={myEvents} view={myView} />;
}

export default App;
