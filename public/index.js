import { Core as Manager } from "../src/core"

window.onload = () => {
    const crop = new Manager('crop');
    crop.addDraw('line', { stroke: 3, type: 'line' });
    const line = crop.getDraw('line');
    line.setColor('points', 'rgb(255, 0, 0)');
    line.setColor('stroke', 'rgb(255, 0, 0)');
    line.onListener('onmousedown', event => {
        console.log('onmousedown', event);
    }).onListener('onchange', event => {
        console.log('onchange', event);
    }).onListener('onmouseup', event => {
        console.log('onmouseup', event);
    });
    crop.setEdit('line');
    crop.create();
}
