import { Datepicker, Page, Segmented, SegmentedGroup, setOptions /* localeImport */ } from '@mobiscroll/react';
import { useCallback, useState } from 'react';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const [pickerStyle, setPickerStyle] = useState('outline');

  const handleStyleChange = useCallback((event) => {
    setPickerStyle(event.target.value);
  }, []);

  return (
    <Page>
      <div className="mbsc-padding">
        <label>
          External input <Datepicker controls={['date']} inputComponent="input" inputProps={{ placeholder: 'Please select...' }} />
        </label>
      </div>
      <SegmentedGroup value={pickerStyle} onChange={handleStyleChange}>
        <Segmented value="standard">Standard</Segmented>
        <Segmented value="outline">Outline</Segmented>
        <Segmented value="box">Box</Segmented>
      </SegmentedGroup>
      <div>
        <Datepicker
          controls={['date']}
          inputStyle={pickerStyle === 'standard' ? 'underline' : pickerStyle}
          label="Date"
          labelStyle="stacked"
          placeholder="Please select..."
        />
        <Datepicker controls={['date']} display="inline" inlineStyle={pickerStyle} />
      </div>
    </Page>
  );
}

export default App;
