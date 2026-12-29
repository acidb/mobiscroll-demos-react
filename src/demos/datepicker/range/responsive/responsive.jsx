import { Datepicker, Page, setOptions /* localeImport */ } from '@mobiscroll/react';
import { useMemo } from 'react';

setOptions({
  // localeJs,
  // themeJs
});

function App() {
  const myResponsive = useMemo(
    () => ({
      xsmall: {
        display: 'bottom',
        touchUi: true,
      },
      small: {
        display: 'anchored',
        touchUi: true,
      },
      custom: {
        // Custom breakpoint
        breakpoint: 800,
        display: 'anchored',
        touchUi: false,
      },
    }),
    [],
  );

  return (
    <Page>
      <Datepicker responsive={myResponsive} select="range" showRangeLabels={true} inputStyle="box" placeholder="Please Select..." />
    </Page>
  );
}

export default App;
