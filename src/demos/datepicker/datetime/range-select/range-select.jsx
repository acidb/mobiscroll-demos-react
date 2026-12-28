import { Datepicker, setOptions /* localeImport */ } from '@mobiscroll/react';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  return (
    <div>
      <Datepicker
        controls={['datetime']}
        select="range"
        display="inline"
        showRangeLabels={true}
        rangeStartLabel="Outbound"
        rangeEndLabel="Return"
        minRange={3 * 24 * 60 * 60 * 1000}
        maxRange={10 * 24 * 60 * 60 * 1000}
      />
    </div>
  );
}

export default App;
