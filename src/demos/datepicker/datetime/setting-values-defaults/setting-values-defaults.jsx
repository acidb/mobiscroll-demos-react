import { Button, Datepicker, Page, setOptions /* localeImport */ } from '@mobiscroll/react';
import { useCallback, useMemo, useRef, useState } from 'react';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const initialValue = new Date(2020, 11, 24);

  const [now, setNow] = useState();
  const [custom, setCustom] = useState();
  const [val, setVal] = useState();
  const nowRef = useRef();
  const customRef = useRef();

  const nowButtons = useMemo(
    () => [
      {
        text: 'Now',
        handler: () => {
          setNow(new Date());
          nowRef.current.close();
        },
      },
      'set',
      'cancel',
    ],
    [],
  );

  const customButtons = useMemo(
    () => [
      {
        text: '05 Jan 2020',
        handler: () => {
          setCustom(new Date(2020, 0, 5));
          customRef.current.close();
        },
      },
      'set',
      'cancel',
    ],
    [],
  );

  const autoButtons = useMemo(
    () => [
      {
        text: 'Close',
        handler: 'cancel',
      },
    ],
    [],
  );

  const handleNowChange = useCallback((ev) => {
    setNow(ev.value);
  }, []);

  const handleCustomChange = useCallback((ev) => {
    setCustom(ev.value);
  }, []);

  const setValue = useCallback(() => {
    setVal(new Date(2020, 0, 2));
  }, []);

  const setToday = useCallback(() => {
    setVal(new Date());
  }, []);

  const handleValueChange = useCallback((ev) => {
    setVal(ev.value);
  }, []);

  return (
    <Page>
      <div className="mbsc-form-group">
        <div className="mbsc-form-group-title">Controlling the default value</div>
        <Datepicker label="Default" controls={['date']} placeholder="Please select...">
          Default
        </Datepicker>
        <Datepicker label="Custom default" controls={['date']} defaultSelection={initialValue} placeholder="Please select...">
          Custom default
        </Datepicker>
      </div>
      <div className="mbsc-form-group">
        <div className="mbsc-form-group-title">Setting a custom value</div>
        <div className="mbsc-button-group-block">
          <Button onClick={setValue}>Set 02-01-2020</Button>
          <Button onClick={setToday}>Set today</Button>
        </div>
        <Datepicker controls={['date']} display="inline" value={val} onChange={handleValueChange} />
      </div>
      <div className="mbsc-form-group">
        <div className="mbsc-form-group-title">Buttons API</div>
        <Datepicker
          controls={['date']}
          buttons={nowButtons}
          ref={nowRef}
          value={now}
          onChange={handleNowChange}
          label="Now"
          placeholder="Please select..."
        ></Datepicker>
        <Datepicker
          controls={['date']}
          buttons={customButtons}
          ref={customRef}
          value={custom}
          onChange={handleCustomChange}
          label="Custom"
          placeholder="Please select..."
        ></Datepicker>
        <Datepicker controls={['date']} buttons={autoButtons} label="Auto set" placeholder="Please select...">
          Auto set
        </Datepicker>
      </div>
    </Page>
  );
}

export default App;
