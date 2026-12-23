// Phaser empties a text's frame when the text is destroyed. A late timer or
// tween that then writes to it (setText, setColor, setFontSize) crashes with
// "Cannot read properties of null (reading 'cut')". There is nothing left to
// draw at that point, so such a write is simply ignored.
const proto = Phaser.GameObjects.Text.prototype;
const update = proto.updateText;
proto.updateText = function () {
  return this.frame?.data ? update.call(this) : this;
};
