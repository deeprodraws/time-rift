import { SCENE as factories } from './scenes/ch24-factories.js';
// Quick moments of chapter 24. Every fact is from Stearns, chapter 24, section 24.5 and 24.5.1 (pages 719 and 720). The talk itself is invented.
export const QUICK = {
  // Delhi, 1945, after the war: a Congress volunteer and you talk to a British official.
  quit: {
    kind: 'talk', who: 'official', friend: 'volunteer', room: 'office', keepOrder: true,
    title: 'Quit India',
    goal: 'Delhi, India, 1945: win the argument for freedom',
    // Congress and Congress leaders: 24.5.1
    intro: 'I\'m with Congress, the party that wants India free from Britain. Help me talk to him.',
    items: [
      { // 24.5: the "impregnable" fortress at Singapore fell; the early Japanese victories destroyed the myth of the white man's invincibility
        say: 'Nobody can beat Britain. You need us to keep you safe.',
        tip: 'In the war, Japan took Singapore, a British fortress nobody was supposed to beat.',
        replies: [
          { t: 'Then how did Singapore fall?', ok: true, back: '...Singapore. We thought nobody could take it.' },
          { t: 'Singapore held, so we trust you.', back: 'It did not hold. You have just made my point for me.' },
          { t: 'We would rather talk about trade.', back: 'I was talking about safety. So you have no answer.' },
        ],
        why: 'Japan\'s wins ended the idea that Europeans could not be beaten.',
      },
      { // 24.5.1: Congress offered to support the war effort for a share of power and a promise of independence; the viceroy and Churchill refused.
        // The Cripps talks collapsed in 1942 and Quit India began that summer
        say: 'Congress would not help us fight the war.',
        tip: 'We offered to help, if Britain promised to free India after the war. Britain refused.',
        replies: [
          { t: 'We did offer. Britain said no.', ok: true, back: 'Yes. You did offer. And we refused.' },
          { t: 'We offered, and Britain said yes.', back: 'We said no, and you know it. Get your story straight.' },
          { t: 'The war is over. Forget about it.', back: 'I will not forget it. That is no answer.' },
        ],
        why: 'After talks failed in 1942, Congress began the Quit India protests.',
      },
      { // 24.5: the Atlantic Charter of 1941, "right of all people to choose the form of government under which they live"; Roosevelt persuaded a reluctant Churchill
        say: 'Only nations like ours can choose their own government.',
        tip: 'In 1941 Britain signed the Atlantic Charter. It gives that right to all people.',
        replies: [
          { t: 'The paper you signed says all people.', ok: true, back: 'All people. Yes. We did sign that.' },
          { t: 'The Charter leaves India out.', back: 'Then you agree with me. We are finished here.' },
          { t: 'But India is a very big country.', back: 'Big or small, that is not what I said.' },
        ],
        why: 'US President Roosevelt had talked Churchill into adding those words.',
      },
      { // 24.5.1: Churchill's defeat in the first postwar election in 1945 brought a Labour government ready to deal with India's nationalist leaders
        say: 'Churchill, our leader in the war, will never let India go.',
        tip: 'Churchill just lost the election. The new leaders in London will talk to us.',
        replies: [
          { t: 'He lost. The new leaders will talk.', ok: true, back: 'Then it is over. India will rule itself.' },
          { t: 'He won, so we must ask him again.', back: 'He lost. So there is no use asking him.' },
          { t: 'Then we should give up.', back: 'Good. Then we have nothing more to say.' },
        ],
        why: 'In 1945 Britain\'s new Labour government was ready to deal with India.',
      },
    ],
    // 24.5.1: power handed over in the summer of 1947 to India and Pakistan; communal rioting took hundreds of thousands of lives
    end: 'Summer 1947: British rule in India ends',
    learn: [
      'Two new nations, India and Pakistan. The split set off terrible violence.',
      'Congress began the Quit India protests in 1942, and Britain jailed its leaders',
      'Britain\'s new Labour government was ready to deal with India\'s leaders in 1945',
    ],
  },
};
if (factories) QUICK.factories = factories;
