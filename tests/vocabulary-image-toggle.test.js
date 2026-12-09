import test from 'node:test';
import assert from 'node:assert/strict';
import {vocabularyImage,setVocabularyImagesHidden} from '../js/vocabulary-images.js';

const card={image:{status:'ready',src:'assets/vocabulary/1a/u1/apple.jpg',alt:'An apple'}};

test('pictures show by default with a Hide image toggle',()=>{
 setVocabularyImagesHidden(false);
 const html=vocabularyImage(card,String);
 assert.match(html,/data-image-toggle aria-expanded="true"><span>Hide image<\/span>/);
 assert.doesNotMatch(html,/data-vocab-image hidden/);
});

test('the hide preference folds pictures away behind Show image',()=>{
 setVocabularyImagesHidden(true);
 const html=vocabularyImage(card,String,{concealAnswer:true});
 assert.match(html,/data-image-toggle aria-expanded="false"><span>Show image<\/span>/);
 assert.match(html,/data-vocab-image hidden/);
 setVocabularyImagesHidden(false);
});

test('cards without a picture get no toggle',()=>{
 assert.equal(vocabularyImage({},String),'');
});
