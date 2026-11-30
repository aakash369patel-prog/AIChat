<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $invoice_number }}</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 11px;
            color: #1e293b;
            line-height: 1.45;
        }
        .page { padding: 36px 42px 48px; }
        .header {
            width: 100%;
            border-bottom: 2px solid #6366f1;
            padding-bottom: 18px;
            margin-bottom: 28px;
        }
        .header-table { width: 100%; border-collapse: collapse; }
        .header-table td { vertical-align: top; }
        .brand-logo {
            display: block;
            height: 46px;
            width: auto;
            max-width: 260px;
            margin-bottom: 10px;
        }
        .brand-lockup-img {
            display: block;
            width: 280px;
            height: 56px;
            margin-bottom: 8px;
        }
        .brand-name {
            font-size: 20px;
            font-weight: bold;
            color: #312e81;
            letter-spacing: -0.02em;
        }
        .brand-meta { margin-top: 6px; font-size: 10px; color: #64748b; }
        .brand-meta p { margin-bottom: 2px; }
        .doc-title {
            text-align: right;
            font-size: 26px;
            font-weight: bold;
            color: #0f172a;
            letter-spacing: 0.08em;
        }
        .doc-subtitle {
            text-align: right;
            font-size: 10px;
            color: #64748b;
            margin-top: 4px;
        }
        .meta-grid {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 28px;
        }
        .meta-grid td {
            width: 25%;
            vertical-align: top;
            padding: 12px 14px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
        }
        .meta-label {
            font-size: 9px;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: #94a3b8;
            margin-bottom: 4px;
        }
        .meta-value {
            font-size: 12px;
            font-weight: bold;
            color: #0f172a;
        }
        .status-paid {
            display: inline-block;
            background: #dcfce7;
            color: #166534;
            font-size: 10px;
            font-weight: bold;
            padding: 3px 10px;
            border-radius: 999px;
        }
        .status-other {
            display: inline-block;
            background: #fef3c7;
            color: #92400e;
            font-size: 10px;
            font-weight: bold;
            padding: 3px 10px;
            border-radius: 999px;
        }
        .section-title {
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #6366f1;
            margin-bottom: 8px;
        }
        .bill-to {
            margin-bottom: 26px;
            padding: 14px 16px;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            background: #fff;
        }
        .bill-to .name { font-size: 14px; font-weight: bold; color: #0f172a; }
        .bill-to .email { font-size: 11px; color: #475569; margin-top: 4px; }
        .items { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .items thead th {
            text-align: left;
            font-size: 9px;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: #fff;
            background: #4f46e5;
            padding: 10px 12px;
        }
        .items thead th.right { text-align: right; }
        .items tbody td {
            padding: 14px 12px;
            border-bottom: 1px solid #e2e8f0;
            vertical-align: top;
        }
        .items tbody td.right { text-align: right; }
        .item-title { font-weight: bold; color: #0f172a; font-size: 12px; }
        .item-detail { font-size: 10px; color: #64748b; margin-top: 4px; max-width: 320px; }
        .totals-wrap { width: 100%; margin-top: 8px; }
        .totals-wrap table { width: 260px; margin-left: auto; border-collapse: collapse; }
        .totals-wrap td { padding: 6px 0; font-size: 11px; }
        .totals-wrap td.label { color: #64748b; text-align: left; }
        .totals-wrap td.value { text-align: right; color: #0f172a; }
        .totals-wrap tr.divider td {
            border-top: 1px solid #e2e8f0;
            padding-top: 10px;
        }
        .totals-wrap tr.total td {
            font-size: 14px;
            font-weight: bold;
            color: #312e81;
            padding-top: 10px;
            border-top: 2px solid #6366f1;
        }
        .footer {
            margin-top: 40px;
            padding-top: 16px;
            border-top: 1px solid #e2e8f0;
            font-size: 9px;
            color: #94a3b8;
        }
        .footer p { margin-bottom: 4px; }
        .footer strong { color: #64748b; }
        .note-box {
            margin-top: 20px;
            padding: 10px 12px;
            background: #fffbeb;
            border: 1px solid #fde68a;
            border-radius: 4px;
            font-size: 9px;
            color: #92400e;
        }
        .thank-you {
            margin-top: 24px;
            font-size: 12px;
            color: #475569;
        }
    </style>
</head>
<body>
<div class="page">
    <div class="header">
        <table class="header-table">
            <tr>
                <td style="width: 55%;">
                    @if(!empty($logo_src))
                        <img src="{{ $logo_src }}" class="brand-logo" alt="{{ $company['name'] }}">
                    @elseif(!empty($use_brand_lockup))
                        @include('pdf.partials.brand-lockup')
                    @else
                        <div class="brand-name">{{ $company['name'] }}</div>
                    @endif
                    <div class="brand-meta">
                        @foreach($company['address_lines'] as $line)
                            <p>{{ $line }}</p>
                        @endforeach
                        @if(!empty($company['gstin']))
                            <p>GSTIN: {{ $company['gstin'] }}</p>
                        @endif
                        @if(!empty($company['pan']))
                            <p>PAN: {{ $company['pan'] }}</p>
                        @endif
                        @if(!empty($company['email']))
                            <p>{{ $company['email'] }}</p>
                        @endif
                        @if(!empty($company['website']))
                            <p>{{ $company['website'] }}</p>
                        @endif
                    </div>
                </td>
                <td style="width: 45%;">
                    <div class="doc-title">INVOICE</div>
                    <div class="doc-subtitle">Tax invoice / payment receipt</div>
                </td>
            </tr>
        </table>
    </div>

    <table class="meta-grid">
        <tr>
            <td>
                <div class="meta-label">Invoice number</div>
                <div class="meta-value">{{ $invoice_number }}</div>
            </td>
            <td>
                <div class="meta-label">Issue date</div>
                <div class="meta-value">{{ $issued_at }}</div>
            </td>
            <td>
                <div class="meta-label">Payment date</div>
                <div class="meta-value">{{ $paid_at ?? '—' }}</div>
            </td>
            <td>
                <div class="meta-label">Status</div>
                <div class="meta-value">
                    @if($status_paid)
                        <span class="status-paid">{{ $status }}</span>
                    @else
                        <span class="status-other">{{ $status }}</span>
                    @endif
                </div>
            </td>
        </tr>
    </table>

    <div class="section-title">Bill to</div>
    <div class="bill-to">
        <div class="name">{{ $customer['name'] }}</div>
        <div class="email">{{ $customer['email'] }}</div>
    </div>

    <div class="section-title">Line items</div>
    <table class="items">
        <thead>
            <tr>
                <th style="width: 46%;">Description</th>
                <th style="width: 18%;">Period</th>
                <th class="right" style="width: 10%;">Qty</th>
                <th class="right" style="width: 13%;">Unit price</th>
                <th class="right" style="width: 13%;">Amount</th>
            </tr>
        </thead>
        <tbody>
            @foreach($line_items as $item)
                <tr>
                    <td>
                        <div class="item-title">{{ $item['description'] }}</div>
                        <div class="item-detail">{{ $item['detail'] }}</div>
                    </td>
                    <td>{{ $item['period'] }}</td>
                    <td class="right">{{ $item['qty'] }}</td>
                    <td class="right">{{ $item['unit_price'] }}</td>
                    <td class="right">{{ $item['amount'] }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="totals-wrap">
        <table>
            <tr>
                <td class="label">Base plan amount</td>
                <td class="value">{{ $summary['base_plan'] }}</td>
            </tr>
            <tr>
                <td class="label">Platform fee ({{ $summary['platform_fee_percent'] }}%)</td>
                <td class="value">{{ $summary['platform_fee'] }}</td>
            </tr>
            <tr class="divider">
                <td class="label">Subtotal</td>
                <td class="value">{{ $summary['subtotal'] }}</td>
            </tr>
            <tr class="total">
                <td class="label">Total paid</td>
                <td class="value">{{ $summary['total'] }}</td>
            </tr>
        </table>
    </div>

    <p class="thank-you">Thank you for your subscription to {{ $plan_name }}.</p>

    @if($synthetic)
        <div class="note-box">
            This receipt was generated from subscription records. A formal payment record may not have been stored at checkout time.
        </div>
    @endif

    <div class="footer">
        <p><strong>Payment terms:</strong> Paid in full · Currency: {{ $currency }}</p>
        <p>This is a computer-generated invoice and is valid without signature.</p>
        <p>For billing support, contact {{ $company['email'] ?? 'support' }}.</p>
    </div>
</div>
</body>
</html>