import { FAVOR_ARCH, FAVOR_DISGRACE, FAVOR_HONOUR, RESOURCE_META } from '../game/catalog';
import { HudSnapshot } from '../game/types';
import { ResourceIcon } from './RomanIcons';

interface EmperorCardProps {
  hud: HudSnapshot;
  onAccept: () => void;
  onReject: () => void;
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** The Emperor's current request, shown once there is a port to ship from. */
export function EmperorCard({ hud, onAccept, onReject }: EmperorCardProps) {
  const { request } = hud;
  if (!request && !hud.hasPort) return null;
  const label = request ? RESOURCE_META[request.resource].label : '';
  const standing =
    hud.favor >= FAVOR_HONOUR
      ? 'El Emperador te honra: +10% de impuestos.'
      : hud.favor < FAVOR_DISGRACE
        ? 'En desgracia: −10% de impuestos.'
        : hud.favor < FAVOR_ARCH
          ? `Con ${FAVOR_ARCH} de favor: Arco de Triunfo y derecho a la laurea.`
          : `Con ${FAVOR_HONOUR} de favor: +10% de impuestos.`;

  return (
    <section
      aria-label="Encargo del Emperador"
      className="emperor-card absolute bottom-2 left-0 z-[19] w-64 max-w-full pointer-events-auto rounded-lg bg-[#191511]/95 border border-[#b78e4a]/45 shadow-xl p-2.5 text-xs text-[#f4ede0]"
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <h2 className="font-display text-sm font-bold text-[#f4ca64]">Encargo del Emperador</h2>
        <span className="font-mono-num text-[#d6c9b4] whitespace-nowrap">Favor {hud.favor}</span>
      </div>
      <p className="mb-1.5 text-[11px] text-[#d8b46c]">{standing}</p>

      {!request && (
        <p className="text-[#b9aa94]">
          {hud.requestCooldown > 0
            ? `Próximo encargo en ${clock(hud.requestCooldown)}.`
            : 'Produce madera, piedra, pan, vino o cerámica para recibir encargos.'}
        </p>
      )}

      {request?.status === 'offered' && (
        <>
          <p className="mb-2">
            Roma pide <strong>{request.amount} de {label}</strong> en {clock(request.remainingSeconds)} y
            paga <strong>{request.reward} denarios</strong>.
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={onAccept}
              className="min-h-9 rounded font-semibold bg-[#c9953c] text-[#17120c] hover:bg-[#dba84f] cursor-pointer"
            >
              Aceptar
            </button>
            <button
              type="button"
              onClick={onReject}
              className="min-h-9 rounded font-semibold bg-[#2e231f] text-[#f3d4cc] border border-[#c64635]/35 hover:bg-[#3e2b25] cursor-pointer"
            >
              Rechazar
            </button>
          </div>
        </>
      )}

      {request?.status === 'active' && (
        <>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="flex items-center gap-1.5">
              <ResourceIcon resource={request.resource} className="w-4 h-4" />
              {label} {request.delivered}/{request.amount}
            </span>
            <span className="font-mono-num">{clock(request.remainingSeconds)}</span>
          </div>
          <progress
            className="roman-progress"
            aria-label={`${label} enviado`}
            max={request.amount}
            value={request.delivered}
          />
          <p className="mt-1 text-[#b9aa94]">
            En el Horreum: {Math.floor(hud.stock[request.resource])} · paga {request.reward}
          </p>
          {!hud.portLinked && (
            <p className="mt-1 text-[#f08b78]">Une el Puerto con un Horreum por calzada.</p>
          )}
        </>
      )}
    </section>
  );
}
