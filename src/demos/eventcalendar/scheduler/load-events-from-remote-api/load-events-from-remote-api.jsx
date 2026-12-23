import { Eventcalendar, getJson, setOptions /* localeImport */ } from '@mobiscroll/react';
import { useEffect, useMemo, useState } from 'react';

setOptions({
  // themeJs,
  // localeJs
});

function App() {
  const [myEvents, setEvents] = useState([]);

  const myView = useMemo(
    () => ({
      calendar: { type: 'week' },
      scheduler: { type: 'day' },
    }),
    [],
  );

  useEffect(() => {
    getJson('https://node.mobiscroll.com/trial/events/?vers=5', (events) => {
      setEvents(events);
    });
  }, []);

  return <Eventcalendar data={myEvents} view={myView} />;
}

export default App;
