<script lang="ts">
  import { composer } from '../../app/composer.svelte';
  import { BEATS_PER_BAR, TICKS_PER_BEAT, beatSeconds, bpm, formatBpm } from '../../core/timing';
  import { texture } from '../../theme/textures';
  import Button from '../kit/Button.svelte';
  import { confirm } from '../kit/confirm.svelte';
  import Icon from '../kit/Icon.svelte';
  import Slider from '../kit/Slider.svelte';

  let ticks = $derived(composer.song.ticksPerBeat);
  let beats = $derived(composer.song.beatsPerBar);
  // The same speed counted in beats, in twos and in fours.
  let tempos = $derived([1, 2, 4].map((n) => formatBpm(bpm(ticks) / n)));

  async function startOver() {
    const empty = composer.song.lanes.every((l) => !l.notes.length);
    if (empty || (await confirm({ title: 'Start a new song?', text: 'It takes the place of the one you have now.', yes: 'New song' }))) {
      composer.newSong();
    }
  }
</script>

<header>
  <h1 class="label"><img src={texture('redstone/logo')} alt="" /> Noteblock Compose</h1>
  <Button tone={composer.playing ? 'red' : 'green'} data-tip={`${composer.playing ? 'Stop' : 'Play'}\nSpace`} onclick={() => composer.togglePlay()}>
    <Icon name={composer.playing ? 'stop' : 'play'} />
    <span class="play">{composer.playing ? 'Stop' : 'Play'}</span>
  </Button>

  <div class="group">
    <span class="label">Volume</span>
    <Slider label="Volume" min={0} max={100} value={Math.round(composer.volume * 100)} onchange={(v) => (composer.volume = v / 100)} />
  </div>
  <div class="group">
    <span class="label">Beat</span>
    <Slider
      label="Game ticks per beat"
      tip={'Game ticks per beat\nThere are 20 in a second\nOdd numbers need more than repeaters'}
      unit="gt"
      knob={48}
      width={10}
      tone={ticks % 2 ? 'orange' : 'stone'}
      {...TICKS_PER_BEAT}
      value={ticks}
      onchange={(ticksPerBeat, gesture) => composer.setTempo({ ticksPerBeat }, gesture)}
    />
    <span class="label">Bar</span>
    <Slider
      label="Beats per bar"
      tip="Beats per bar"
      knob={32}
      width={6}
      {...BEATS_PER_BAR}
      value={beats}
      onchange={(beatsPerBar, gesture) => composer.setTempo({ beatsPerBar }, gesture)}
    />
  </div>
  <output class="screen bevel sunken slot" data-tip={`Beats per minute\n${tempos[0]} if a beat is a quarter\n${tempos[1]} if it is an eighth\n${tempos[2]} if it is a sixteenth\nA beat lasts ${beatSeconds(ticks)} s`}>
    {tempos.join('/')} <small class="tiny">BPM</small>
  </output>
  <div class="end"><Button onclick={startOver}>New song</Button></div>
</header>

<style>
  header {
    flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; padding: 8px 12px;
    background: url('../../../assets/textures/gui/wood.png') 0 0 / 32px; border-bottom: 4px solid var(--outline);
  }
  h1 { display: flex; align-items: center; gap: 10px; margin: 0; font-size: 24px; font-weight: 400; white-space: nowrap; }
  h1 img { width: 32px; height: 32px; }
  .play { width: 44px; text-align: center; }
  .group { display: flex; align-items: center; gap: 8px; }
  .end { margin-left: auto; }
  .screen {
    width: 224px; white-space: nowrap; height: calc(var(--u) * 2); padding: 0 10px; display: flex; align-items: center; justify-content: flex-end; gap: 6px;
    color: var(--screen); font-size: 16px;
  }
  .screen small { opacity: 0.65; }
</style>
