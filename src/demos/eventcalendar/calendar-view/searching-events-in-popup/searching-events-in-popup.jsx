import {
  CalendarNav,
  CalendarNext,
  CalendarPrev,
  CalendarToday,
  Eventcalendar,
  formatDate,
  getJson,
  Input,
  Popup,
  setOptions /* localeImport */,
} from '@mobiscroll/react';
import { useCallback, useMemo, useRef, useState } from 'react';
import './searching-events-in-popup.css';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const [calEvents, setCalEvents] = useState([]);
  const [isPopupOpen, setPopupOpen] = useState(false);
  const [listEvents, setListEvents] = useState([]);
  const [searchInput, setSearchInput] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState([]);

  const calInst = useRef();
  const lastRequest = useRef(0);
  const lastSearch = useRef(0);
  const timer = useRef(null);

  const calView = useMemo(() => ({ calendar: { labels: true } }), []);
  const listView = useMemo(() => ({ agenda: { type: 'year', size: 5 } }), []);

  const handleInputChange = useCallback((ev) => {
    const searchText = ev.target.value;
    const search = ++lastSearch.current;

    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (searchText.length > 0) {
        getJson('https://node.mobiscroll.com/trial/searchevents/?text=' + searchText, (data) => {
          // Skip outdated results: only the last search counts
          if (search !== lastSearch.current) {
            return;
          }

          setListEvents(data);
          setPopupOpen(true);
        });
      } else {
        setPopupOpen(false);
      }
    }, 200);
  }, []);

  const handleInputFocus = useCallback((ev) => {
    if (ev.target.value.length > 0) {
      setPopupOpen(true);
    }
  }, []);

  const handlePageLoading = useCallback((args) => {
    const request = ++lastRequest.current;
    const start = formatDate('YYYY-MM-DD', args.viewStart);
    const end = formatDate('YYYY-MM-DD', args.viewEnd);

    setTimeout(() => {
      getJson('https://node.mobiscroll.com/trial/searchevents/?start=' + start + '&end=' + end, (data) => {
        // Skip outdated answers: only the last request counts
        if (request !== lastRequest.current) {
          return;
        }

        setCalEvents(data);
      });
    });
  }, []);

  const handlePopupClose = useCallback(() => {
    setPopupOpen(false);
  }, []);

  const handleEventClick = useCallback((args) => {
    setSelectedEvent([args.event]);
    setPopupOpen(false);
    calInst.current.navigateToEvent(args.event);
  }, []);

  const searchInputRef = useCallback((input) => {
    setSearchInput(input && input.nativeElement);
  }, []);

  const customHeader = useCallback(
    () => (
      <>
        <CalendarNav />
        <div className="mds-search-bar mbsc-flex-1-0">
          <Input
            autoComplete="off"
            inputStyle="box"
            placeholder="Search events"
            startIcon="material-search"
            ref={searchInputRef}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
          />
        </div>
        <CalendarPrev />
        <CalendarToday />
        <CalendarNext />
      </>
    ),
    [handleInputChange, handleInputFocus, searchInputRef],
  );

  return (
    <>
      <Eventcalendar
        clickToCreate={false}
        dragToCreate={false}
        dragToMove={false}
        dragToResize={false}
        data={calEvents}
        ref={calInst}
        renderHeader={customHeader}
        selectedEvents={selectedEvent}
        selectMultipleEvents={true}
        view={calView}
        onPageLoading={handlePageLoading}
      />
      <Popup
        anchor={searchInput}
        contentPadding={false}
        display="anchored"
        focusElm={searchInput}
        focusOnOpen={false}
        focusOnClose={false}
        isOpen={isPopupOpen}
        scrollLock={false}
        showArrow={false}
        showOverlay={false}
        width={400}
        onClose={handlePopupClose}
      >
        <Eventcalendar
          className="mds-search-results"
          data={listEvents}
          showControls={false}
          view={listView}
          onEventClick={handleEventClick}
        />
      </Popup>
    </>
  );
}

export default App;
