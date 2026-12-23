import { Eventcalendar, getJson, setOptions /* localeImport */ } from '@mobiscroll/react';
import { useEffect, useMemo, useState } from 'react';
import './load-events-from-remote-api.css';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const [myEvents, setEvents] = useState([]);

  const myView = useMemo(() => ({ agenda: { type: 'month' } }), []);

  useEffect(() => {
    getJson('https://node.mobiscroll.com/trial/events/?vers=5', (events) => {
      setEvents(events);
    });
  }, []);

  return <Eventcalendar data={myEvents} view={myView} />;
}

export default App;
