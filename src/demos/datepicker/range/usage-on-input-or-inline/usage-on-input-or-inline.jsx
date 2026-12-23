import { Datepicker, Input, Page, Segmented, SegmentedGroup, setOptions /* localeImport */ } from '@mobiscroll/react';
import { useCallback, useMemo, useState } from 'react';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const [start, startRef] = useState(null);
  const [end, endRef] = useState(null);
  const [pickerStyle, setPickerStyle] = useState('outline');
  const inputStyle = pickerStyle === 'standard' ? 'underline' : pickerStyle;

  const handleStyleChange = useCallback((event) => {
    setPickerStyle(event.target.value);
  }, []);

  const inputProps = useMemo(
    () => ({
      placeholder: 'Please select...',
    }),
    [],
  );

  const boxInputProps = useMemo(
    () => ({
      label: 'Range',
      labelStyle: 'stacked',
      inputStyle,
      placeholder: 'Please select...',
    }),
    [inputStyle],
  );

  return (
    <Page>
      <div className="mbsc-padding">
        <label>
          External input <Datepicker select="range" inputComponent="input" inputProps={inputProps} />
        </label>
      </div>
      <SegmentedGroup value={pickerStyle} onChange={handleStyleChange}>
        <Segmented value="standard">Standard</Segmented>
        <Segmented value="outline">Outline</Segmented>
        <Segmented value="box">Box</Segmented>
      </SegmentedGroup>
      <div>
        <Datepicker select="range" inputProps={boxInputProps} />
        <div className="mbsc-grid mbsc-no-padding">
          <div className="mbsc-row">
            <div className="mbsc-col-6">
              <Input ref={startRef} label="Start" labelStyle="stacked" inputStyle={inputStyle} placeholder="Please select..."></Input>
            </div>
            <div className="mbsc-col-6">
              <Input ref={endRef} label="End" labelStyle="stacked" inputStyle={inputStyle} placeholder="Please select..."></Input>
            </div>
          </div>
        </div>
        <Datepicker select="range" startInput={start} endInput={end} />
        <Datepicker select="range" display="inline" inlineStyle={pickerStyle} />
      </div>
    </Page>
  );
}

export default App;
