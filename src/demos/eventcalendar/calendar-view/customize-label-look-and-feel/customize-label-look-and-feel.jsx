import { Eventcalendar, getJson, setOptions, Toast /* localeImport */ } from '@mobiscroll/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import './customize-label-look-and-feel.css';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const [myEvents, setEvents] = useState([]);
  const [isToastOpen, setToastOpen] = useState(false);
  const [toastText, setToastText] = useState();

  const myView = useMemo(() => ({ calendar: { labels: true } }), []);

  const handleToastClose = useCallback(() => {
    setToastOpen(false);
  }, []);

  const handleEventClick = useCallback((args) => {
    setToastText(args.event.title);
    setToastOpen(true);
  }, []);

  const customLabel = useCallback(
    (data) =>
      data.isMultiDay ? (
        <div className="mds-custom-label mds-custom-label-long" style={{ background: data.original.color }}>
          <div className="mds-custom-label-title">{data.original.title}</div>
        </div>
      ) : (
        <div className="mds-custom-label" style={{ background: data.original.color }}>
          <div className="mds-custom-label-time">{data.start}</div>
          <div className="mds-custom-label-title">{data.original.title}</div>
        </div>
      ),
    [],
  );

  useEffect(() => {
    getJson('https://node.mobiscroll.com/trial/events/?vers=5', (events) => {
      setEvents(events);
    });
  }, []);

  return (
    <>
      <Eventcalendar
        // drag
        renderCalendarEvent={customLabel}
        data={myEvents}
        view={myView}
        onEventClick={handleEventClick}
      />
      <Toast message={toastText} isOpen={isToastOpen} onClose={handleToastClose} />
    </>
  );
}

export default App;
