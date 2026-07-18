import { QRCodeSVG } from 'qrcode.react'

type WaitingRoomProps = {
  message: string
  copyLabel: string
  scanLabel: string
  qrCodeLabel: string
  inviteUrl: string
  onCopy: () => void
}

function WaitingRoom({ message, copyLabel, scanLabel, qrCodeLabel, inviteUrl, onCopy }: WaitingRoomProps) {
  return (
    <div className="waiting-panel">
      <p>{message}</p>
      <button className="button primary-button copy-invite-button" type="button" onClick={onCopy}>{copyLabel}</button>
      <p className="qr-code-description">{scanLabel}</p>
      <div className="qr-code"><QRCodeSVG value={inviteUrl} size={180} bgColor="#ffffff" fgColor="#171621" title={qrCodeLabel} /></div>
    </div>
  )
}

export default WaitingRoom
