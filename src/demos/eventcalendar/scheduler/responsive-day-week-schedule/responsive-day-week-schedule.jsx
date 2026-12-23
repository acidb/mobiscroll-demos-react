import { Eventcalendar, getJson, setOptions /* localeImport */ } from '@mobiscroll/react';
import { useEffect, useMemo, useState } from 'react';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const [myEvents, setEvents] = useState([]);

  const myResponsive = useMemo(
    () => ({
      xsmall: {
        view: {
          scheduler: { type: 'day' },
        },
      },
      custom: {
        // Custom breakpoint
        breakpoint: 600,
        view: {
          scheduler: { type: 'week' },
        },
      },
    }),
    [],
  );

  useEffect(() => {
    getJson('https://node.mobiscroll.com/trial/events/?vers=5', (events) => {
      setEvents(events);
    });
  }, []);

  return (
    <Eventcalendar
      // drag
      data={myEvents}
      responsive={myResponsive}
    />
  );
}

export default App;
