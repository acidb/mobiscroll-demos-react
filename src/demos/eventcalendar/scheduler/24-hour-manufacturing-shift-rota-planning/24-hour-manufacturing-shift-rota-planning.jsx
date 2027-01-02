import { Eventcalendar, setOptions, Toast /* localeImport */ } from '@mobiscroll/react';
import { useCallback, useMemo, useRef, useState } from 'react';
import './24-hour-manufacturing-shift-rota-planning.css';

setOptions({
  // localeJs,
  // themeJs
});

const morningColor = '#4a8c4d';
const afternoonColor = '#f87c6b';
const nightColor = '#8567AD';

const shifts = {
  morning: { startHour: 6, endHour: 14, title: 'Morning Shift', color: morningColor },
  afternoon: { startHour: 14, endHour: 22, title: 'Afternoon Shift', color: afternoonColor },
  night: { startHour: 22, endHour: 6, nextDay: true, title: 'Night Shift', color: nightColor },
};

// Crews working the morning, afternoon and night shift, rotating every 3 days
const crewRotations = [
  ['A', 'B', 'C'],
  ['C', 'A', 'B'],
  ['B', 'C', 'A'],
];

const getShiftByHour = (hour) => {
  if (hour >= 6 && hour < 14) {
    return shifts.morning;
  }
  if (hour >= 14 && hour < 22) {
    return shifts.afternoon;
  }
  if (hour >= 22 || hour < 6) {
    return shifts.night;
  }
  return shifts.afternoon;
};

const calculateStart = (start) => {
  const d = new Date(start);
  const originalHour = d.getHours();
  const shift = getShiftByHour(originalHour);
  d.setHours(shift.startHour, 0, 0, 0);
  if (shift.startHour === 22 && originalHour < 6) {
    d.setDate(d.getDate() - 1);
  }
  return d;
};

const calculateEnd = (start) => {
  const d = new Date(start);
  const startHour = d.getHours();
  const shift = getShiftByHour(d.getHours());
  d.setHours(shift.endHour, 0, 0, 0);
  if (shift.nextDay && startHour === 22) {
    d.setDate(d.getDate() + 1);
  }
  return d;
};

const getTitle = (startHours) => getShiftByHour(startHours).title;

const getColor = (startHours) => getShiftByHour(startHours).color;

// Returns the midnight of the day column a time belongs to, since the columns run from 06:00 to 06:00
const getShiftDay = (date) => {
  const day = new Date(date);
  if (day.getHours() < 6) {
    day.setDate(day.getDate() - 1);
  }
  day.setHours(0, 0, 0, 0);
  return day;
};

const getMidnight = (date) => {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
};

const generateShifts = (day) => {
  const dayNr = Math.floor(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 864e5);
  const crews = crewRotations[Math.floor(dayNr / 3) % 3];
  return ['morning', 'afternoon', 'night'].map((key, i) => {
    const start = new Date(day);
    start.setHours(shifts[key].startHour, 0, 0, 0);
    return {
      id: key + '-' + day.toISOString(),
      resource: crews[i],
      title: shifts[key].title,
      start: start,
      end: calculateEnd(start),
      color: shifts[key].color,
    };
  });
};

const resources = [
  { id: 'A', name: 'Crew A' },
  { id: 'B', name: 'Crew B' },
  { id: 'C', name: 'Crew C' },
];

const view = {
  scheduler: {
    type: 'week',
    allDay: false,
    startTime: '06:00',
    endTime: '06:00+1',
    timeCellStep: 120,
    timeLabelStep: 120,
  },
};

function App() {
  const [myEvents, setMyEvents] = useState([]);
  const [visibleDays, setVisibleDays] = useState(null);
  const [draggedEventStart, setDraggedEventStart] = useState(null);
  const [draggedEventEnd, setDraggedEventEnd] = useState(null);
  const [draggedEventResource, setDraggedEventResource] = useState(null);
  const [availableSlotOnHover, setAvailableSlotOnHover] = useState(null);
  const [isToastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const generatedDays = useRef({});

  // Collects the crews without a shift on the visible days and highlights their columns in red
  const { crewsWithoutShift, missingShiftColors } = useMemo(() => {
    const crewsWithoutShift = {};
    const missingShiftColors = [];
    if (visibleDays) {
      const covered = {};
      myEvents.forEach((event) => {
        covered[event.resource + getShiftDay(event.start).toISOString()] = true;
      });
      for (const day = new Date(visibleDays.firstDay); day < visibleDays.lastDay; day.setDate(day.getDate() + 1)) {
        for (const resource of resources) {
          const key = resource.id + day.toISOString();
          if (!covered[key]) {
            const colorStart = new Date(day);
            colorStart.setHours(6, 0, 0, 0);
            const colorEnd = new Date(colorStart);
            colorEnd.setDate(colorEnd.getDate() + 1);
            crewsWithoutShift[key] = true;
            missingShiftColors.push({ start: colorStart, end: colorEnd, background: '#ffdbd280', resource: resource.id });
          }
        }
      }
    }
    return { crewsWithoutShift, missingShiftColors };
  }, [myEvents, visibleDays]);

  const colors = useMemo(
    () => (availableSlotOnHover ? [...missingShiftColors, availableSlotOnHover] : missingShiftColors),
    [missingShiftColors, availableSlotOnHover],
  );

  // Generates the sample shifts for the visible days that were not visited before
  const handlePageLoading = useCallback((args) => {
    setTimeout(() => {
      const firstDay = getMidnight(args.firstDay);
      const lastDay = getMidnight(args.lastDay);
      const newShifts = [];
      for (const day = new Date(firstDay); day < lastDay; day.setDate(day.getDate() + 1)) {
        const key = day.toISOString();
        if (!generatedDays.current[key]) {
          generatedDays.current[key] = true;
          newShifts.push(...generateShifts(day));
        }
      }
      if (newShifts.length) {
        setMyEvents((prev) => [...prev, ...newShifts]);
      }
      setVisibleDays({ firstDay, lastDay });
    });
  }, []);

  const getAvailableSlots = useCallback(
    (resourceId, dayStart) => {
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      dayEnd.setHours(6, 0, 0, 0);
      const dayEvents = myEvents.filter((e) => {
        const eStart = new Date(e.start);
        return eStart >= dayStart && eStart < dayEnd;
      });
      const slots = { morning: true, afternoon: true, night: true };
      dayEvents.forEach((e) => {
        if (e.resource === resourceId) {
          slots.morning = slots.afternoon = slots.night = false;
        } else {
          const startHour = new Date(e.start).getHours();
          if (startHour === 6) {
            slots.morning = false;
          } else if (startHour === 14) {
            slots.afternoon = false;
          } else if (startHour === 22) {
            slots.night = false;
          }
        }
      });
      return slots;
    },
    [myEvents],
  );

  const handleCellHoverIn = useCallback(
    (args) => {
      const shift = getShiftByHour(new Date(args.date).getHours());
      const dayStart = getShiftDay(args.date);
      dayStart.setHours(6, 0, 0, 0);
      const availableSlots = getAvailableSlots(args.resource.id, dayStart);
      const slotKey = Object.keys(availableSlots).find((key) => availableSlots[key] && shifts[key].startHour === shift.startHour);
      if (slotKey) {
        const startTime = new Date(dayStart);
        startTime.setHours(shifts[slotKey].startHour, 0, 0, 0);
        setAvailableSlotOnHover({
          background: '#c1ffe180',
          cssClass: 'available-slot mbsc-font-icon mbsc-icon-plus',
          start: +startTime + 1,
          end: new Date(+startTime + 8 * 60 * 60 * 1000 - 1),
          resource: args.resource.id,
        });
      } else {
        setAvailableSlotOnHover(null);
      }
    },
    [getAvailableSlots],
  );

  const handleCellHoverOut = useCallback(() => {
    setAvailableSlotOnHover(null);
  }, []);

  const handleEventCreate = useCallback(
    (args) => {
      const event = { ...args.event, id: Date.now() };
      const dayStart = new Date(event.start);
      dayStart.setHours(6, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      dayEnd.setHours(6, 0, 0, 0);
      const dayEvents = myEvents.filter((e) => {
        const eStart = new Date(e.start);
        return eStart >= dayStart && eStart < dayEnd;
      });
      const conflict = dayEvents.find((ev) => ev.resource === event.resource || +new Date(ev.start) === +new Date(event.start));
      if (conflict) {
        setToastMessage('Already assigned');
        setToastOpen(true);
        return false;
      }
      setAvailableSlotOnHover(null);
      setMyEvents((prev) => [...prev, event]);
    },
    [myEvents],
  );

  const handleEventDelete = useCallback((args) => {
    setMyEvents((prev) => prev.filter((e) => e.id !== args.event.id));
    setToastMessage(args.event.title + ' deleted');
    setToastOpen(true);
  }, []);

  const handleEventDragStart = useCallback((args) => {
    setDraggedEventStart(args.event.start);
    setDraggedEventEnd(args.event.end);
    setDraggedEventResource(args.event.resource);
  }, []);

  const handleEventUpdateFailed = useCallback(() => {
    setToastMessage('Already assigned');
    setToastOpen(true);
  }, []);

  const handleEventUpdate = useCallback(
    (args) => {
      const event = args.event;
      const dayStart = new Date(event.start);
      dayStart.setHours(6, 0, 0, 0);
      const dragStartDay = new Date(draggedEventStart);
      dragStartDay.setHours(6, 0, 0, 0);
      if (+dayStart !== +dragStartDay) {
        return false;
      }

      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      dayEnd.setHours(6, 0, 0, 0);
      const dayEvents = myEvents.filter((e) => {
        const eStart = new Date(e.start);
        return eStart >= dayStart && eStart < dayEnd;
      });
      const conflicts = dayEvents.filter(
        (ev) => ev.id !== event.id && (ev.resource === event.resource || +new Date(ev.start) === +new Date(event.start)),
      );
      const evStart = new Date(event.start);
      event.title = getTitle(evStart.getHours());
      event.color = getColor(evStart.getHours());

      if (conflicts.length) {
        let shouldReturn = false;
        conflicts.forEach((sh, i) => {
          if (sh.resource === event.resource) {
            if (+event.start === +new Date(sh.start)) {
              shouldReturn = true;
            }
            conflicts[i] = { ...sh, resource: draggedEventResource };
          } else {
            const start = new Date(draggedEventStart);
            conflicts[i] = {
              ...sh,
              start: draggedEventStart,
              end: draggedEventEnd,
              title: getTitle(start.getHours()),
              color: getColor(start.getHours()),
            };
          }
        });
        if (shouldReturn) {
          return false;
        }
        setMyEvents((prev) =>
          prev.map((e) => {
            const updated = [...conflicts, event].find((u) => u.id === e.id);
            return updated || e;
          }),
        );
      } else {
        if (dayEvents.some((ev) => ev.id === event.id)) {
          setMyEvents((prev) => prev.map((e) => (e.id === event.id ? event : e)));
        }
      }

      setDraggedEventStart(null);
      setDraggedEventEnd(null);
      setDraggedEventResource(null);
    },
    [myEvents, draggedEventStart, draggedEventEnd, draggedEventResource],
  );

  const extendDefaultEvent = useCallback((args) => {
    const start = new Date(args.start);
    const newStart = calculateStart(start);
    const newEnd = calculateEnd(start);
    const title = getTitle(newStart.getHours());
    const color = getColor(newStart.getHours());
    return {
      title: title,
      start: newStart,
      end: newEnd,
      color: color,
    };
  }, []);

  const customResource = useCallback(
    (res, day) => {
      const style = crewsWithoutShift[res.id + day.toISOString()]
        ? { color: '#53000080', background: '#ffdbd280', margin: '-0.5em', padding: '0.5em' }
        : {};
      return <div style={style}>{res.name}</div>;
    },
    [crewsWithoutShift],
  );

  const handleToastClose = useCallback(() => {
    setToastOpen(false);
  }, []);

  return (
    <>
      <Eventcalendar
        cssClass="mds-24-hour-manufacturing-calendar"
        data={myEvents}
        colors={colors}
        dragToMove={true}
        dragToCreate={false}
        clickToCreate="single"
        dragToResize={false}
        dragTimeStep={480}
        dragTimeStepBase="viewStart"
        eventDelete={true}
        eventOverlap={false}
        extendDefaultEvent={extendDefaultEvent}
        onPageLoading={handlePageLoading}
        onCellHoverIn={handleCellHoverIn}
        onCellHoverOut={handleCellHoverOut}
        onEventCreate={handleEventCreate}
        onEventDelete={handleEventDelete}
        onEventDragStart={handleEventDragStart}
        onEventUpdateFailed={handleEventUpdateFailed}
        onEventUpdate={handleEventUpdate}
        groupBy="date"
        resources={resources}
        renderResource={customResource}
        view={view}
      />
      <Toast isOpen={isToastOpen} message={toastMessage} onClose={handleToastClose} />
    </>
  );
}

export default App;
