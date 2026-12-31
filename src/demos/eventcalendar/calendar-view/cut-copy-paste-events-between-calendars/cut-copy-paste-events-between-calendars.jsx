import { Eventcalendar, Page, Segmented, SegmentedGroup, Select, setOptions, Snackbar, Toast /* localeImport */ } from '@mobiscroll/react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { dyndatetime } from '../../../../dyndatetime';
import './cut-copy-paste-events-between-calendars.css';

setOptions({
  // localeJs,
  // themeJs
});

const today = new Date();

function App() {
  const menu = useMemo(
    () => [
      { text: 'Copy', value: 'c' },
      { text: 'Cut', value: 'x' },
      { text: 'Paste', value: 'v' },
      { text: 'Delete', value: 'delete' },
    ],
    [],
  );

  const disabledMenu = useMemo(
    () => [
      { text: 'Copy', value: 'c', disabled: true },
      { text: 'Cut', value: 'x', disabled: true },
      { text: 'Paste', value: 'v' },
      { text: 'Delete', value: 'delete', disabled: true },
    ],
    [],
  );

  const [selectValue, setSelectValue] = useState();
  const [menuAnchor, setMenuAnchor] = useState();
  const [activeCalendar, setActiveCalendar] = useState('first');
  const [cutCalendar, setCutCalendar] = useState('first');
  const [toDate, setToDate] = useState(today);
  const [firstToDate, setFirstToDate] = useState(today);
  const [secondToDate, setSecondToDate] = useState(today);
  const [originDate, setOriginDate] = useState(today);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuData, setMenuData] = useState(menu);
  const [firstSelectedEvents, setFirstSelectedEvents] = useState([]);
  const [secondSelectedEvents, setSecondSelectedEvents] = useState([]);
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [isToastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isSnackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarChange, setSnackbarChange] = useState();
  const [firstEvents, setFirstEvents] = useState([
    {
      start: dyndatetime('y,m,2,9'),
      end: dyndatetime('y,m,6,18'),
      title: 'Business of Software Conference',
      color: '#ff6d42',
    },
    {
      start: dyndatetime('y,m,10,7'),
      end: dyndatetime('y,m,10,8'),
      title: 'Green box to post office',
      color: '#6e7f29',
    },
    {
      start: dyndatetime('y,m,15,9,30'),
      end: dyndatetime('y,m,15,10,30'),
      title: 'Product team mtg.',
      color: '#f67944',
    },
    {
      start: dyndatetime('y,m,23,11,0'),
      end: dyndatetime('y,m,23,11,45'),
      title: 'Stakeholder mtg.',
      color: '#a144f6',
    },
    {
      start: dyndatetime('y,m,28,13,0'),
      end: dyndatetime('y,m,28,13,45'),
      title: "Lunch @ Butcher's",
      color: '#00aabb',
    },
  ]);
  const [secondEvents, setSecondEvents] = useState([
    {
      start: dyndatetime('y,m,4,8,45'),
      end: dyndatetime('y,m,4,10'),
      title: 'Quick mtg. with Martin',
      color: '#de3d83',
    },
    {
      start: dyndatetime('y,m,8,15,0'),
      end: dyndatetime('y,m,8,16,0'),
      title: 'General orientation',
      color: '#a71111',
    },
    {
      start: dyndatetime('y,m,10,13'),
      end: dyndatetime('y,m,14,21'),
      title: 'Friends binge marathon',
      color: '#7bde83',
    },
    {
      start: dyndatetime('y,m,23,8'),
      end: dyndatetime('y,m,27,9'),
      title: 'Product team mtg.',
      color: '#913aa7',
    },
  ]);

  const dummyRef = useRef();
  const isMenuOpen = useRef();
  const action = useRef();
  const changes = useRef([]);

  const myView = useMemo(() => ({ calendar: { labels: 'all' } }), []);

  const handleToastClose = useCallback(() => {
    setToastOpen(false);
  }, []);

  const handleSnackbarClose = useCallback(() => {
    setSnackbarOpen(false);
  }, []);

  const handlePageLoading = useCallback(
    (args) => {
      setTimeout(() => {
        if (activeCalendar === 'first') {
          setFirstToDate(args.month);
        } else {
          setSecondToDate(args.month);
        }
        setToDate(args.month);
      });
    },
    [activeCalendar],
  );

  const handleCellRightClick = useCallback(
    (args) => {
      if (!isMenuOpen.current) {
        args.domEvent.preventDefault();
        setMenuData(disabledMenu);
        setMenuAnchor(args.domEvent.target);
        setTimeout(() => {
          setMenuOpen(true);
        });
      }
    },
    [isMenuOpen, disabledMenu],
  );

  const handleEventRightClick = useCallback(
    (args) => {
      const selected = activeCalendar === 'first' ? firstSelectedEvents : secondSelectedEvents;
      if (!selected.some((event) => event.id === args.event.id)) {
        const setSelected = activeCalendar === 'first' ? setFirstSelectedEvents : setSecondSelectedEvents;
        setSelected([args.event]);
      }
      args.domEvent.preventDefault();
      setMenuData(menu);
      setMenuAnchor(args.domEvent.target);
      setTimeout(() => {
        setMenuOpen(true);
      });
      isMenuOpen.current = true;
    },
    [activeCalendar, firstSelectedEvents, secondSelectedEvents, menu],
  );

  // Remember a change for Undo, and keep the focus in the demo for the next shortcut
  const addChange = useCallback((change) => {
    changes.current.push(change);
    dummyRef.current.focus({ preventScroll: true });
  }, []);

  // Undo the last change, or the one that the snackbar is about
  const undoChange = useCallback((change) => {
    const index = changes.current.indexOf(change);
    dummyRef.current.focus({ preventScroll: true });
    if (index !== -1) {
      const { setSource, removed, setTarget, added } = change;
      const isOther = (ev) => !added.some((event) => event.id === ev.id);
      setTarget((events) => events.filter(isOther));
      setSource((events) => [...events, ...removed]);
      // The added events are gone, forget what happened to them since
      const later = changes.current.slice(index + 1).filter((ch) => {
        ch.removed = ch.removed.filter(isOther);
        ch.added = ch.added.filter(isOther);
        return ch.removed.length + ch.added.length > 0;
      });
      changes.current = [...changes.current.slice(0, index), ...later];
      setFirstSelectedEvents([]);
      setSecondSelectedEvents([]);
      setToastMessage('Event' + ((added.length || removed.length) === 1 ? '' : 's') + ' reverted');
      setToastOpen(true);
    }
  }, []);

  const snackbarButton = useMemo(
    () => ({
      action: () => {
        undoChange(snackbarChange);
      },
      text: 'Undo',
    }),
    [snackbarChange, undoChange],
  );

  const offerUndo = useCallback((message, change) => {
    setTimeout(() => {
      setSnackbarMessage(message);
      setSnackbarChange(change);
      setSnackbarOpen(true);
    });
  }, []);

  // Keep the focus in the demo, also after a drop that changes nothing
  const handleEventDragEnd = useCallback(() => {
    dummyRef.current.focus({ preventScroll: true });
  }, []);

  const handleEventCreated = useCallback(
    (args) => {
      const setEvents = activeCalendar === 'first' ? setFirstEvents : setSecondEvents;
      setEvents((events) => [...events, args.event]);
      addChange({ setSource: setEvents, removed: [], setTarget: setEvents, added: [args.event] });
    },
    [activeCalendar, addChange],
  );

  const handleEventUpdated = useCallback(
    (args) => {
      const setEvents = activeCalendar === 'first' ? setFirstEvents : setSecondEvents;
      addChange({
        setSource: setEvents,
        removed: args.eventItems.map((item) => item.oldEvent),
        setTarget: setEvents,
        added: args.eventItems.map((item) => item.event),
      });
    },
    [activeCalendar, addChange],
  );

  const removeEvents = useCallback(
    (deleted) => {
      const isDeleted = (ev) => deleted.some((event) => event.id === ev.id);
      const removed = (activeCalendar === 'first' ? firstEvents : secondEvents).filter(isDeleted);
      if (removed.length > 0) {
        const setEvents = activeCalendar === 'first' ? setFirstEvents : setSecondEvents;
        const change = { setSource: setEvents, removed, setTarget: setEvents, added: [] };

        setEvents((events) => events.filter((ev) => !isDeleted(ev)));
        addChange(change);
        offerUndo('Event' + (removed.length === 1 ? '' : 's') + ' deleted', change);
      }
    },
    [activeCalendar, addChange, firstEvents, offerUndo, secondEvents],
  );

  const handleEventDeleted = useCallback(
    (args) => {
      removeEvents(args.events);
    },
    [removeEvents],
  );

  // The selected events that are still in the calendar
  const getActiveSelectedEvents = useCallback(() => {
    const events = activeCalendar === 'first' ? firstEvents : secondEvents;
    const selected = activeCalendar === 'first' ? firstSelectedEvents : secondSelectedEvents;
    return events.filter((ev) => selected.some((event) => event.id === ev.id));
  }, [activeCalendar, firstEvents, secondEvents, firstSelectedEvents, secondSelectedEvents]);

  const monthDiff = useCallback((d1, d2) => d2.getMonth() - d1.getMonth() + 12 * (d2.getFullYear() - d1.getFullYear()), []);

  const pasteEvents = useCallback(() => {
    const isCut = action.current === 'cut';
    const isSelected = (ev) => selectedEvents.some((event) => event.id === ev.id);
    // A cut event can only be pasted while it is still in its calendar
    const events = isCut ? (cutCalendar === 'first' ? firstEvents : secondEvents).filter(isSelected) : selectedEvents;
    if (events.length > 0) {
      const setSource = cutCalendar === 'first' ? setFirstEvents : setSecondEvents;
      const setTarget = activeCalendar === 'first' ? setFirstEvents : setSecondEvents;
      const pasted = events.map((event) => {
        const newEvent = Object.assign({}, event);
        const startDate = new Date(event.start);
        const endDate = new Date(event.end);
        const diff = Math.abs(endDate - startDate);
        const day = startDate.getDate();

        startDate.setMonth(startDate.getMonth() - monthDiff(toDate, originDate));
        // Use the last day of the month, if it has no such day
        if (startDate.getDate() !== day) {
          startDate.setDate(0);
        }

        newEvent.start = startDate;
        newEvent.end = new Date(startDate.getTime() + diff);

        delete newEvent.id;

        return newEvent;
      });
      const message = 'Event' + (pasted.length === 1 ? '' : 's') + ' pasted';
      const change = { setSource, removed: isCut ? events : [], setTarget, added: pasted };

      setTarget((prevEvents) => [...prevEvents, ...pasted]);
      addChange(change);

      if (isCut) {
        setSource((prevEvents) => prevEvents.filter((ev) => !isSelected(ev)));
        setSelectedEvents([]);
        offerUndo(message, change);
      } else {
        setToastMessage(message);
        setToastOpen(true);
      }
    }
  }, [activeCalendar, addChange, cutCalendar, firstEvents, monthDiff, offerUndo, originDate, secondEvents, selectedEvents, toDate]);

  const activateAction = useCallback(
    (type, events) => {
      const act = type == 'copy' ? ' copied' : ' cut';
      // Keep copies, a later move changes the events themselves
      setSelectedEvents(events.map((event) => ({ ...event })));
      setOriginDate(toDate);
      setToastMessage('Event' + (events.length === 1 ? '' : 's') + act);
      setToastOpen(true);
    },
    [toDate],
  );

  const copyEvents = useCallback(() => {
    const events = getActiveSelectedEvents();
    if (events.length > 0) {
      action.current = 'copy';
      activateAction('copy', events);
    }
  }, [activateAction, getActiveSelectedEvents]);

  const cutEvents = useCallback(() => {
    const events = getActiveSelectedEvents();
    if (events.length > 0) {
      action.current = 'cut';
      setCutCalendar(activeCalendar);
      activateAction('cut', events);
    }
  }, [activateAction, activeCalendar, getActiveSelectedEvents]);

  const detectAction = useCallback(
    (key) => {
      switch (key) {
        case 'delete': // Delete
          removeEvents(getActiveSelectedEvents());
          break;
        case 'c': // Copy
          copyEvents();
          break;
        case 'x': // Cut
          cutEvents();
          break;
        case 'z': // Undo
          undoChange(changes.current[changes.current.length - 1]);
          break;
        case 'v': // Paste
          pasteEvents();
          break;
        default:
      }
    },
    [copyEvents, cutEvents, getActiveSelectedEvents, pasteEvents, removeEvents, undoChange],
  );

  const handleFirstSelectedEventsChange = useCallback((args) => {
    setFirstSelectedEvents(args.events);
  }, []);

  const handleSecondSelectedEventsChange = useCallback((args) => {
    setSecondSelectedEvents(args.events);
  }, []);

  const handleSelectChange = useCallback(
    (args) => {
      setSelectValue(args.value);
      detectAction(args.value);
    },
    [detectAction],
  );

  const handleSelectClose = useCallback(() => {
    isMenuOpen.current = false;
    setMenuOpen(false);
    // Clear selection
    setSelectValue(null);
  }, []);

  const switchCalendar = useCallback(
    (ev) => {
      setActiveCalendar(ev.target.value);
      if (ev.target.value === 'first') {
        setToDate(firstToDate);
        setSecondSelectedEvents([]);
      } else {
        setToDate(secondToDate);
        setFirstSelectedEvents([]);
      }
    },
    [firstToDate, secondToDate],
  );

  const handleKeyDown = (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey) {
      detectAction(ev.key);
    }
    if (ev.key === 'Delete') {
      detectAction('delete');
    }
  };

  return (
    <Page>
      <div onKeyDown={handleKeyDown}>
        <div className="mbsc-flex-col md-copy-cut-paste">
          <div className="mbsc-flex-none">
            <SegmentedGroup name="controlled" onChange={switchCalendar}>
              <Segmented value="first" checked={activeCalendar === 'first'}>
                First calendar
              </Segmented>
              <Segmented value="second" checked={activeCalendar === 'second'}>
                Second calendar
              </Segmented>
            </SegmentedGroup>
          </div>
          <div className="mbsc-flex-col mbsc-flex-1-1">
            <div id="demo-copy-cut-paste-first-cont" className="mbsc-flex-1-1 md-copy-cut-paste-cont">
              <Eventcalendar
                className={activeCalendar === 'first' ? '' : 'md-hide-calendar'}
                view={myView}
                clickToCreate={true}
                dragToCreate={true}
                dragToMove={true}
                dragToResize={true}
                selectMultipleEvents={true}
                data={firstEvents}
                selectedEvents={firstSelectedEvents}
                onSelectedEventsChange={handleFirstSelectedEventsChange}
                onPageLoading={handlePageLoading}
                onCellRightClick={handleCellRightClick}
                onEventRightClick={handleEventRightClick}
                onEventDragEnd={handleEventDragEnd}
                onEventCreated={handleEventCreated}
                onEventUpdated={handleEventUpdated}
                onEventDeleted={handleEventDeleted}
              />
            </div>
            <div id="demo-copy-cut-paste-second-cont" className="mbsc-flex-1-1 md-copy-cut-paste-cont">
              <Eventcalendar
                className={activeCalendar === 'second' ? '' : 'md-hide-calendar'}
                view={myView}
                clickToCreate={true}
                dragToCreate={true}
                dragToMove={true}
                dragToResize={true}
                selectMultipleEvents={true}
                data={secondEvents}
                selectedEvents={secondSelectedEvents}
                onSelectedEventsChange={handleSecondSelectedEventsChange}
                onPageLoading={handlePageLoading}
                onCellRightClick={handleCellRightClick}
                onEventRightClick={handleEventRightClick}
                onEventDragEnd={handleEventDragEnd}
                onEventCreated={handleEventCreated}
                onEventUpdated={handleEventUpdated}
                onEventDeleted={handleEventDeleted}
              />
            </div>
            <Select
              touchUi={false}
              display="anchored"
              focusTrap={false}
              anchor={menuAnchor}
              isOpen={menuOpen}
              buttons={[]}
              data={menuData}
              value={selectValue}
              onChange={handleSelectChange}
              onClose={handleSelectClose}
              inputProps={{ type: 'hidden' }}
            />
          </div>
        </div>
        <div tabIndex={-1} ref={dummyRef}></div>
      </div>
      <Toast isOpen={isToastOpen} message={toastMessage} onClose={handleToastClose} />
      <Snackbar isOpen={isSnackbarOpen} duration={3000} message={snackbarMessage} button={snackbarButton} onClose={handleSnackbarClose} />
    </Page>
  );
}

export default App;
