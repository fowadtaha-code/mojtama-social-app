const fs = require('fs');
let app = fs.readFileSync('App.js', 'utf8');

app = app.replace(
  /<TouchableOpacity([^>]*)>([\s\S]*?>فيديو<[\s\S]*?)<\/TouchableOpacity>/g,
  function (match, attrs, inner) {
    if (attrs.includes('onPress=')) {
      return match.replace(/onPress=\{[^}]*\}/, "onPress={function () { handleFriendVideoPress({ title: 'فيديو حمّله أحد الأصدقاء', friendName: 'سارة المنصور', handle: '@sara_m' }); }}");
    }
    return "<TouchableOpacity" + attrs + " onPress={function () { handleFriendVideoPress({ title: 'فيديو حمّله أحد الأصدقاء', friendName: 'سارة المنصور', handle: '@sara_m' }); }}>" + inner + "</TouchableOpacity>";
  }
);

app = app.replace(
  /<TouchableOpacity([^>]*)>([\s\S]*?(?:حالات|الحالات|story)[\s\S]*?)<\/TouchableOpacity>/g,
  function (match, attrs, inner) {
    if (inner.includes('إنهاء المكالمة')) return match;
    if (attrs.includes('onPress=')) {
      return match.replace(/onPress=\{[^}]*\}/, "onPress={function () { handleFriendStoriesPress(0); }}");
    }
    return "<TouchableOpacity" + attrs + " onPress={function () { handleFriendStoriesPress(0); }}>" + inner + "</TouchableOpacity>";
  }
);

fs.writeFileSync('App.js', app);
const b = require('@babel/core');
b.transformFileSync('App.js', { presets: ['babel-preset-expo'] });
console.log('HOOKED_REAL_VIDEO_STORY_OK');
