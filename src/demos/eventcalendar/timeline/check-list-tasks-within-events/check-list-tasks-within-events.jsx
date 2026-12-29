import { Eventcalendar, getJson, Prompt, setOptions, Toast /* localeImport */ } from '@mobiscroll/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import './check-list-tasks-within-events.css';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const [myEvents, setEvents] = useState([]);
  const [isPromptOpen, setPromptOpen] = useState(false);
  const [promptTitle, setPromptTitle] = useState('');
  const [isToastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [tempEvent, setTempEvent] = useState();

  const myView = useMemo(
    () => ({
      timeline: {
        type: 'week',
        eventHeight: 'variable',
        eventDisplay: 'fill',
      },
    }),
    [],
  );

  const myResources = useMemo(
    () => [
      {
        id: 1,
        name: 'Site Plumbing Squad',
        description: 'Elite construction plumbers ensuring flawless pipeline installations on every site.',
        color: '#01adff',
      },
      {
        id: 2,
        name: 'Pipeline Builders',
        description: 'Constructing fluid pathways, one precision connection at a time.',
        color: '#239a21',
      },
      {
        id: 3,
        name: 'Blueprint Plumbers',
        description: 'Turning plans into precise pipelines with expert craftsmanship.',
        color: '#ff4600',
      },
      {
        id: 4,
        name: 'Site Supply Specialists',
        description: 'Delivering essential plumbing materials promptly to construction sites',
        color: '#4981d6',
      },
      {
        id: 5,
        name: 'Infrastructure Installers',
        description: ' Building the backbone of modern plumbing systems efficiently.',
        color: '#f1e920',
      },
      {
        id: 6,
        name: 'Steel Sinks Squad',
        description: 'Installing robust sinks for industrial and commercial settings.',
        color: '#f7961e',
      },
    ],
    [],
  );

  const addTask = useCallback((args) => {
    const ev = args.original;
    setTempEvent(ev);
    setPromptTitle('Add new task to ' + ev.title);
    setPromptOpen(true);
  }, []);

  const handleDefaultEvent = useCallback(
    () => ({
      title: 'New Event',
      tasks: ['Default task'],
    }),
    [],
  );

  const customResource = useCallback(
    (resource) => (
      <>
        <div className="mds-tasks-resource-name">{resource.name}</div>
        <div className="mds-tasks-resource-description">{resource.description}</div>
      </>
    ),
    [],
  );

  const customScheduleEventContent = useCallback(
    (event) => (
      <>
        <div className="mds-tasks-event-title">{event.title}</div>
        <div className="mds-tasks-event-subtitle">Task list</div>
        <div className="mds-tasks-event-list">
          {event.original.tasks.map((task, i) => (
            <div className="mds-tasks-event-list-item" key={'task' + i}>
              {task}
            </div>
          ))}
          <div className="mds-tasks-event-list-item mds-tasks-event-add" onClick={() => addTask(event)}>
            + Add task
          </div>
        </div>
      </>
    ),
    [addTask],
  );

  const handleEventCreated = useCallback((args) => {
    setEvents((prevEvents) => [...prevEvents, args.event]);
  }, []);

  const handleEventDeleted = useCallback((args) => {
    setEvents((prevEvents) => prevEvents.filter((event) => event.id !== args.event.id));
  }, []);

  const handleClosePrompt = useCallback(
    (value) => {
      if (value) {
        tempEvent.tasks.push(value);
        const index = myEvents.findIndex((event) => event.id === tempEvent.id);
        const newEventList = [...myEvents];
        newEventList.splice(index, 1, tempEvent);
        setEvents(newEventList);
      }
      setPromptOpen(false);
      setToastMessage('Tasks updated for ' + tempEvent.title);
      setToastOpen(true);
    },
    [myEvents, tempEvent],
  );

  const handleCloseToast = useCallback(() => {
    setToastOpen(false);
  }, []);

  useEffect(() => {
    getJson('https://node.mobiscroll.com/trial/events-check-list-tasks/', (events) => {
      setEvents(events);
    });
  }, []);

  return (
    <>
      <Eventcalendar
        className="mds-tasks-calendar"
        dragToCreate={true}
        clickToCreate={true}
        dragToMove={true}
        dragToResize={true}
        view={myView}
        data={myEvents}
        resources={myResources}
        extendDefaultEvent={handleDefaultEvent}
        renderResource={customResource}
        renderTimelineEventContent={customScheduleEventContent}
        onEventCreated={handleEventCreated}
        onEventDeleted={handleEventDeleted}
      />
      <Prompt title={promptTitle} isOpen={isPromptOpen} onClose={handleClosePrompt} />
      <Toast isOpen={isToastOpen} message={toastMessage} onClose={handleCloseToast} duration={3000} />
    </>
  );
}

export default App;
