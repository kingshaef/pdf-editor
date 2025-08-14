let currentPDF = null;

const uploadInput = document.getElementById('uploadPDF');
const pdfViewer = document.getElementById('pdfViewer');
const addTextBtn = document.getElementById('addTextBtn');
const printPDFBtn = document.getElementById('printPDF');

const boldBtn = document.getElementById('boldBtn');
const italicBtn = document.getElementById('italicBtn');
const underlineBtn = document.getElementById('underlineBtn');

const textColorPalette = document.getElementById('textColorPalette');
const bgColorPalette = document.getElementById('bgColorPalette');

uploadInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const fileReader = new FileReader();
  fileReader.onload = async function() {
    const typedarray = new Uint8Array(this.result);
    currentPDF = await pdfjsLib.getDocument(typedarray).promise;
    renderPages();
  };
  fileReader.readAsArrayBuffer(file);
});

async function renderPages() {
  pdfViewer.innerHTML = '';
  for (let num = 1; num <= currentPDF.numPages; num++) {
    const page = await currentPDF.getPage(num);
    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement('canvas');
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    const context = canvas.getContext('2d');
    await page.render({ canvasContext: context, viewport: viewport }).promise;
    const wrapper = document.createElement('div');
    wrapper.className = 'page-wrapper';
    wrapper.appendChild(canvas);
    pdfViewer.appendChild(wrapper);

    wrapper.addEventListener('click', (e) => {
      if (!addTextBtn.dataset.active) return;
      const box = createTextBox();
      box.style.left = e.offsetX + 'px';
      box.style.top = e.offsetY + 'px';
      wrapper.appendChild(box);
      addTextBtn.dataset.active = '';
    });
  }
}

addTextBtn.addEventListener('click', () => {
  addTextBtn.dataset.active = 'true';
});

function createTextBox() {
  const box = document.createElement('div');
  box.className = 'draggable-text-box';

  const editableDiv = document.createElement('div');
  editableDiv.contentEditable = 'true';
  editableDiv.textContent = 'Type here';
  editableDiv.addEventListener('focus', function() {
    if (editableDiv.textContent === 'Type here') {
      editableDiv.textContent = '';
    }
  });

  box.appendChild(editableDiv);

  let offsetX, offsetY;

  box.addEventListener('mousedown', function(e) {
    if (e.target === editableDiv) return;
    offsetX = e.offsetX;
    offsetY = e.offsetY;
    function onMouseMove(e) {
      box.style.left = e.pageX - box.parentElement.offsetLeft - offsetX + 'px';
      box.style.top = e.pageY - box.parentElement.offsetTop - offsetY + 'px';
    }
    function onMouseUp() {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    }
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  });

  box.ondragstart = () => false;
  return box;
}

// Bold, Italic, Underline buttons
boldBtn.addEventListener('click', () => document.execCommand('bold'));
italicBtn.addEventListener('click', () => document.execCommand('italic'));
underlineBtn.addEventListener('click', () => document.execCommand('underline'));

// Populate color palettes
const colors = ['#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffffff'];

colors.forEach(color => {
  const colorDiv = document.createElement('div');
  colorDiv.style.backgroundColor = color;
  colorDiv.addEventListener('click', () => {
    document.execCommand('foreColor', false, color);
  });
  textColorPalette.appendChild(colorDiv);
});

colors.forEach(color => {
  const colorDiv = document.createElement('div');
  colorDiv.style.backgroundColor = color;
  colorDiv.addEventListener('click', () => {
    document.execCommand('backColor', false, color);
  });
  bgColorPalette.appendChild(colorDiv);
});

printPDFBtn.addEventListener('click', () => {
  window.print();
});