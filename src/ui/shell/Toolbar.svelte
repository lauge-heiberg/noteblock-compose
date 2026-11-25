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

  async function startOver() {
    const empty = composer.song.lanes.every((l) => !l.notes.length);
    if (empty || (await confirm({ title: 'Start en ny sang?', text: 'Den du har nu bliver væk.', yes: 'Ny sang' }))) {
      composer.newSong();
    }
  }
</script>

<header>
  <h1 class="label"><img src={texture('redstone/noteblock')} alt="" /> Noteblock Compose</h1>
  <Button tone={composer.playing ? 'red' : 'green'} data-tip={`${composer.playing ? 'Stop' : 'Afspil'}\nMellemrum`} onclick={() => composer.togglePlay()}>
    <Icon name={composer.playing ? 'stop' : 'play'} />
    <span class="play">{composer.playing ? 'Stop' : 'Afspil'}</span>
  </Button>

  <div class="group">
    <span class="label">Lyd</span>
    <Slider label="Lyd" min={0} max={100} value={Math.round(composer.volume * 100)} onchange={(v) => (composer.volume = v / 100)} />
  </div>
  <div class="group">
    <span class="label">Slag</span>
    <Slider
      label="Game ticks pr. slag"
      tip={'Game ticks pr. slag\nDer er 20 på et sekund\nUlige tal kræver mere end repeatere'}
      unit="gt"
      knob={48}
      width={10}
      {...TICKS_PER_BEAT}
      value={ticks}
      onchange={(ticksPerBeat, gesture) => composer.setTempo({ ticksPerBeat }, gesture)}
    />
    <span class="label">Takt</span>
    <Slider
      label="Slag pr. takt"
      tip="Slag pr. takt"
      knob={32}
      width={6}
      {...BEATS_PER_BAR}
      value={beats}
      onchange={(beatsPerBar, gesture) => composer.setTempo({ beatsPerBar }, gesture)}
    />
  </div>
  <output class="screen bevel sunken slot" data-tip={`Slag i minuttet\nEt slag varer ${beatSeconds(ticks)} s`}>
    {formatBpm(bpm(ticks))} <small>BPM</small>
  </output>
  <div class="end"><Button onclick={startOver}>Ny sang</Button></div>
</header>

<style>
  header {
    flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; padding: 8px 12px;
    background: url('../../../assets/textures/gui/wood.png') 0 0 / 32px; border-bottom: 4px solid var(--outline);
  }
  h1 { display: flex; align-items: center; gap: 10px; margin: 0; font-size: 24px; font-weight: 400; white-space: nowrap; }
  h1 img { width: 32px; height: 32px; }
  .play { width: 36px; text-align: center; }
  .group { display: flex; align-items: center; gap: 8px; }
  .end { margin-left: auto; }
  .screen {
    width: 104px; height: calc(var(--u) * 2); padding: 0 10px; display: flex; align-items: center; justify-content: flex-end; gap: 6px;
    color: var(--screen); font-size: 20px;
  }
  .screen small { opacity: 0.65; }
</style>
