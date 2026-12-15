import { ReproDesigner, ReproViewer } from '@mdgs/repro';
import { examples } from '@mdgs/repro/examples';

// The invoice example: two linked tables (bills and items), one bill per page.
// Replace `data` with rows from your own API.
const sample = examples.invoice;

const designer = new ReproDesigner(document.getElementById('designer'), {
  template: sample.template,
  data: sample.data,
  fields: sample.fields,
});

let viewer;
const show = (name) => {
  const run = name === 'run';
  document.getElementById('designer').style.display = run ? 'none' : '';
  document.getElementById('viewer').style.display = run ? 'block' : 'none';
  document.getElementById('tabDesign').classList.toggle('on', !run);
  document.getElementById('tabRun').classList.toggle('on', run);
  if (run) {
    viewer?.destroy();
    // run whatever is on the designer's canvas right now
    viewer = new ReproViewer(document.getElementById('viewer'), {
      template: designer.getTemplate(),
      data: sample.data,
    });
  }
};

document.getElementById('tabDesign').onclick = () => show('design');
document.getElementById('tabRun').onclick = () => show('run');
