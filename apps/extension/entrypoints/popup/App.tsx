import { useSelectedText } from "../../src/features/lookup/hooks/use-selected-text";
import { LookupFeature } from "../../src/features/lookup/components/lookup-feature";

function App() {
  const { selectedText, state } = useSelectedText();

  return (
    <LookupFeature
      key={selectedText ?? "no-selection"}
      initialQuery={selectedText ?? ""}
      selectionState={state}
    />
  );
}

export default App;
