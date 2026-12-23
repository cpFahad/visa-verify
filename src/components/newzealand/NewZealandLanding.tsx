"use client";

import { useState } from "react";
import type { NzSessionUser } from "@/lib/newzealand/auth";

interface Props {
  user: NzSessionUser | null;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onOpenVerify: (initialQuery?: string) => void;
  onLogout: () => void;
}

const NZ_FERN_LOGO = (
  <svg
    width="200"
    height="64"
    viewBox="0 0 200 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Immigration New Zealand logo"
  >
    <g fill="#1E222C">
      <path d="M11.048 47.597c.128-.157 2.79 10.759 17.607 8.895-2.904-7.11-11.958-11.766-14.055-11.897.398-.314 3.008-2.29 3.43-2.531-.564 1.923 7.939 9.954 14.511 7.73-1.75-5.441-8.97-10.039-10.836-10.11.782-.406 1.564-1.04 2.379-1.433-.43 1.033 5.822 7.253 12.503 6.756.064-3.224-7.169-9.385-8.566-8.895.666-.36 1.686-.968 1.994-1.125.949 2.224 7.117 6.972 11.362 6.194-3.475-7.476-7.9-7.92-7.938-7.927 1.173-.569 1.872-.929 2.084-1.027.012 2.008 6.085 6.534 10.323 5.475-.86-3.33-4.2-6.573-7.476-6.88l2.237-1.08c-.346.628 4.79 4.984 9.65 4.709-2.346-5.795-5.565-5.919-6.72-6.141.655-.301 1.367-.7 2.053-1.066.275.739 2.923 4.565 9.33 3.597-1.617-3.532-4.996-4.71-6.772-4.834.91-.549 1.59-.778 2.25-1.157.456.536 2.052 3.983 8.554 2.727-1.378-3.348-4.36-4.146-5.527-4.375.552-.34 1.2-.7 1.635-.962.436.766 3.745 3.179 7.316 2.172-.686-2.021-3.218-3.231-5.488-3.31a40.698 40.698 0 0 0 1.898-1.327c.327.785 2.27 2.668 6.784 1.406-1.45-2.884-5.156-2.531-5.194-2.512.891-.673 1.148-.909 1.846-1.458.07.033 2.161 3.002 5.816.935-1.103-1.707-2.725-2.616-4.405-2.165.494-.497.917-.857 1.327-1.327-.16.431 2.719 1.975 5.252-.027-1.212-1.196-2.54-1.497-3.982-1.406.288-.425.372-.392.757-.909 0 0 2.263 1.72 4.405-.418-1.745-1.322-3.764-.478-3.77-.478l.826-1.295c.366.49 2.809.962 3.662-.7-.706-.693-2.898-.457-3.13-.294.071-.065.27-.543.398-.798 4.52.563 2.975-4.794 1.956-7.809-17.037 26.384-39.697 7.718-67.41 24.304-1.295 3.427-1.763 7.004-1.423 10.732.038.367.032.654.18 1.485-.052.255.307 2.296 1.044 4.565.545 1.615 1.161 2.701 1.84 4.369.405-.307.866-.66 1.18-.942-1.237-1.792-5.405-12.655-.23-18.993 4.911-.085 5.47 14.212 4.648 15.73.032 0 2.283-1.544 3.155-2.093-1.051-.425-4.77-12.852 1.436-18.012 0 0 5.534 2.158 3.232 15.265.943-.628 2.264-1.197 3.565-1.877-.705-1.25-4.488-10.635 1.565-15.533 3.257 1.36 3.09 11.615 1.814 13.852 1.046-.497 2.168-1.092 3.213-1.576-1.911-.896-1.764-10.543 1.455-13.172 3.585 3.433 2.713 9.202 1.815 11.726 0 0 2.712-1.144 2.693-1.138-2.135-4.1-1.141-9.064 1.141-11.02 1.75 1.145 2.232 4.447 1.43 9.921.763-.313 1.2-.542 1.95-.824-.469-.902-1.7-6.488 1.455-9.496 2.821 1.367 1.821 7.58 1.61 8.215.025-.046 1.654-.654 1.628-.707-.551-1.21-.943-5.808 1.66-8.025 1.033.752 2.123 2.845 1.142 6.809.603-.301 1.257-.563 1.872-.85-.878-1.001-.243-5.037 1.084-6.652 1.59.713 2.27 4.205 1.7 5.363.397-.203.91-.458 1.557-.83-.506-.818-.673-4.579.885-5.606 1.526 1.066 1.372 3.82 1.315 4.435.436-.288 1.712-.955 1.686-.975-.84-.765-1.244-3.29.564-4.813 1.571.353 1.603 3.348 1.469 3.544a49.183 49.183 0 0 0 2.084-1.497c-1.443-.32-1.276-2.682-.494-3.728.955.202 1.628.791 1.943 2.53.372-.346 1.25-1.072 1.52-1.392-.873-.072-1.963-2.002-.616-3.27.404.17 1.648.706 1.77 2.073.179-.13.833-.975.942-1.125-.596-.222-1.27-2.073-.648-2.884.828-.079 1.559 1.06 1.674 1.537l.808-1.197c-.462-.386-1.424-1.498-.577-2.472.93.045 1.263.765 1.462 1.438-9.388 18.738-47.283 21.95-67.057 44.48 0 0-2.059 2.192-2.059 3.238v7.607h.398c1-2.858 4.2-10.131 10.638-15.442M83.1-.003c-2.225.052-3.995 1.949-3.943 4.212.05 2.263 1.91 4.068 4.142 4.009 2.231-.052 4-1.942 3.943-4.212-.058-2.27-1.917-4.068-4.148-4.01h.006Zm3.668 4.022c.044 1.995-1.514 3.67-3.476 3.715-1.968.046-3.603-1.543-3.654-3.532-.052-2.001 1.506-3.669 3.475-3.715 1.962-.045 3.603 1.537 3.655 3.532Z" />
      <path d="M82.69 3.274v-.491h-2.123v.49h.789v2.525h.526V3.274h.808Zm2.95 2.524V2.783h-.546l-.872 1.714-.865-1.714h-.533v3.015h.532V3.83l.629 1.263h.487l.622-1.263V5.8h.545Zm108.414 34.644h-5.098V26.066h5.098c1.564 0 2.847.478 3.738 1.38 1.449 1.485 1.443 3.297 1.43 5.213v1.073c0 1.981.025 3.845-1.43 5.33-.891.903-2.18 1.38-3.738 1.38Zm-2.251-2.603h2.001c.885 0 1.519-.268 1.994-.857.5-.621.577-1.622.577-3.787s-.083-3.047-.577-3.662c-.481-.589-1.109-.857-1.994-.857h-2.001v9.163Zm-56.124 2.603h-9.323v-9.62c0-.962-.013-2.878.436-3.604.487-.766 1.109-1.152 2.327-1.152h6.566v2.603h-5.072c-.353 0-.737.079-1.026.367-.282.287-.378.863-.378 1.242v1.603h5.514v2.61h-5.514v3.335h6.476v2.603l-.006.013ZM91.263 26.066h-9.324v9.628c0 .961-.019 2.877.43 3.597.487.772 1.11 1.15 2.328 1.15h6.572V37.84h-5.072c-.36 0-.744-.079-1.026-.36-.282-.294-.372-.87-.372-1.249v-1.602h5.514v-2.603H84.8v-3.342h6.476v-2.604l-.013-.013Zm69.063 11.773v2.603h-9.188V27.924c.013-.91-.263-1.328-.917-1.727l-.032-.013s-.019-.033-.019-.052c0-.04.025-.066.058-.066h1.673c1.116 0 2.02.354 2.084 3.1v8.673h6.341Zm-81.298 2.603h-2.526l-5.437-8.594v8.594h-2.847V26.066h2.52l5.437 8.581v-8.58h2.853v14.375Zm104.145-7.933v-4.86c-.052-.745-.231-1.144-.815-1.445l-.032-.013s-.019-.033-.019-.053c0-.039.026-.065.058-.065h1.641c1.321-.052 1.988.955 2.013 3.008V40.45h-2.526l-5.437-8.594v8.594h-2.847V26.073h2.526l5.431 8.58v-2.138l.007-.006Zm-14.056-5.036c-.314-.942-.878-1.413-1.686-1.407h-1.045l-5.123 14.376h2.981l.84-2.518h4.873l.827 2.518h2.982l-4.642-12.97h-.007Zm-3.231 7.979 1.68-4.932 1.622 4.932h-3.302Zm-20.859-7.98c-.314-.941-.878-1.412-1.686-1.406h-1.045l-5.13 14.376h2.975l.847-2.518h4.873l.827 2.518h2.975l-4.636-12.97Zm-3.231 7.98 1.686-4.932 1.622 4.932h-3.308Zm-43.525-.576 2.501-8.81h2.135l2.5 8.81 2.136-8.81h2.975l-3.783 14.376h-2.366l-2.527-8.49-2.526 8.49h-2.372l-3.232-12.329c-.308-1.203-.66-1.595-1.456-1.916l-.032-.013s-.025-.033-.025-.052c0-.04.025-.072.057-.072h1.885c1.353.013 2.155.674 2.456 1.988l1.661 6.822.013.006Zm24.994-5.036c.532-.942.898-2.093.93-2.989v-.785h-9.054v2.603h5.655l-5.912 9.451v2.322h9.311v-2.603h-5.938l5.002-7.999h.006ZM129.35 46.224c-.257-.766-.712-1.145-1.372-1.145h-.853l-4.168 11.694h2.424l.686-2.054h3.969l.667 2.054h2.424l-3.777-10.55Zm-2.629 6.494 1.366-4.01 1.321 4.01h-2.687Zm-19.538 3.996c-1.205 0-2.231-.425-3.058-1.269-1.116-1.138-1.116-2.524-1.116-4.44v-.315c0-1.916 0-3.296 1.116-4.44.834-.85 1.834-1.27 3.058-1.27 1.494 0 2.399.387 3.469 1.479l.039.033-1.552 1.582-.032-.039c-.641-.654-1.09-.961-1.917-.961-.552 0-1.039.209-1.366.588-.404.458-.526.93-.526 3.179 0 2.25.129 2.74.526 3.192.321.372.802.575 1.366.575.603 0 1.077-.203 1.462-.628.391-.438.474-1.066.474-1.524v-.353h-1.981v-1.962h4.27v1.688c0 1.74-.295 2.733-1.051 3.538-.834.883-1.898 1.334-3.168 1.334l-.013.013Zm-23.352.052H81.51V50.18l-2.09 4.232H77.86l-2.11-4.238v6.592h-2.314V45.08H75.7l2.944 6.2 2.917-6.2h2.27v11.687Zm12.67 0h-2.315V50.18l-2.09 4.232h-1.565l-2.103-4.238v6.592h-2.32V45.08h2.269l2.937 6.2 2.917-6.2h2.27v11.687Zm54.958-.052c-1.251 0-2.27-.419-3.117-1.288-1.135-1.158-1.135-2.558-1.135-4.5v-.314c0-1.942 0-3.342 1.135-4.5.847-.863 1.866-1.282 3.117-1.282 1.25 0 2.25.419 3.097 1.282 1.147 1.171 1.147 2.603 1.147 4.578v.157c0 1.976 0 3.408-1.147 4.579-.847.863-1.86 1.288-3.097 1.288Zm0-9.764c-.565 0-1.071.215-1.398.601-.411.465-.532.948-.532 3.224 0 2.277.121 2.754.532 3.218.327.386.833.602 1.398.602.564 0 1.051-.216 1.385-.602.416-.47.545-.98.545-3.224 0-2.243-.129-2.753-.545-3.224-.334-.386-.821-.602-1.385-.602v.007Zm-13.793 9.816h-2.321v-9.568h-2.969v-2.119h8.259v2.119h-2.969v9.568Zm28.81 0h-2.059l-4.424-6.985v6.985h-2.315V45.08h2.052l4.424 6.978V45.08h2.322v11.687ZM98.643 48.14v-1.557c.013-.739-.212-1.079-.75-1.4l-.026-.013s-.013-.026-.013-.039c0-.032.02-.052.051-.052h1.36c.91 0 1.654.314 1.699 2.55v9.144h-2.321V48.14Zm-29.508 0v-1.557c.012-.739-.212-1.079-.75-1.4l-.026-.013s-.013-.026-.013-.039c0-.032.02-.052.051-.052h1.36c.916 0 1.654.314 1.699 2.55v9.144h-2.322V48.14Zm73.584 0v-1.557c.013-.739-.212-1.079-.75-1.4l-.026-.013s-.013-.026-.013-.039c0-.032.02-.052.045-.052h1.36c.91 0 1.654.314 1.699 2.55v9.144h-2.321V48.14h.006Zm-20.647 8.626h-2.68l-2.219-4.623h-1.513v4.623h-2.321V45.072h4.501c2.2 0 3.738 1.478 3.738 3.598 0 1.425-.769 2.57-2.051 3.073l2.545 5.023Zm-6.418-6.612h2.039c.936 0 1.564-.595 1.564-1.478s-.628-1.478-1.564-1.478h-2.039v2.956Z" />
    </g>
  </svg>
);

export function NewZealandLanding({
  user,
  onOpenLogin,
  onOpenRegister,
  onOpenVerify,
  onLogout,
}: Props) {
  const [footerQuery, setFooterQuery] = useState("");

  function handleFooterLookup(e: React.FormEvent) {
    e.preventDefault();
    onOpenVerify(footerQuery.trim() || undefined);
  }

  return (
    <div className="znl-root">
      <style>{`
        .znl-root * { box-sizing: border-box; margin: 0; padding: 0; }
        .znl-root { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; color: #2b2b2b; background: #fff; min-height: 100vh; display: flex; flex-direction: column; }

        .znl-info { background: #d64000; color: #fff; padding: 28px 20px 24px; line-height: 1.6; }
        .znl-info-in { max-width: 1140px; margin: 0 auto; display: flex; gap: 24px; align-items: flex-start; flex-wrap: wrap; }
        .znl-info-icon { width: 48px; height: 48px; flex-shrink: 0; margin-top: 4px; color: #fff; }
        .znl-info-left { flex: 0 0 290px; }
        .znl-info-left h2 { font-size: 27px; font-weight: 700; line-height: 1.25; margin: 0 20px 8px 0; color: #fff; }
        .znl-info-date { font-size: 12px; text-transform: uppercase; letter-spacing: .05em; color: rgba(255,255,255,.8); font-weight: 600; }
        .znl-info-right { flex: 1; min-width: 240px; font-size: 16px; line-height: 1.6; color: #fff; }
        .znl-info-right a { color: #fff; text-decoration: underline; font-weight: 600; }

        .znl-header { background: #fff; border-bottom: 1px solid #ddd; padding: 0 20px; }
        .znl-header-in { max-width: 1140px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; min-height: 90px; gap: 20px; flex-wrap: wrap; }
        .znl-actions { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
        .znl-actions button, .znl-actions a { font-size: 16px; color: #333; text-decoration: none; font-weight: 500; background: none; border: none; cursor: pointer; font-family: inherit; }
        .znl-actions button:hover, .znl-actions a:hover { color: #004a80; }
        .znl-btn-login { display: inline-block; padding: 12px 32px !important; background: #0e7ac3 !important; color: #fff !important; border-radius: 8px; font-weight: 700 !important; font-size: 17px !important; }
        .znl-btn-login:hover { background: #1d4ed8 !important; }

        .znl-nav { background: #fff; border-bottom: 2px solid #e5e7eb; padding: 0 20px; }
        .znl-nav-in { max-width: 1140px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; }
        .znl-nav-links { display: flex; flex-wrap: wrap; }
        .znl-nav-links a { color: #1a1a1a; text-decoration: none; padding: 16px 24px; font-size: 17px; font-weight: 700; border-bottom: 3px solid transparent; display: flex; align-items: center; gap: 6px; }
        .znl-nav-links a:hover { border-bottom-color: #005b99; }
        .znl-maori { font-weight: 400; color: #666; }
        .znl-arrow { font-size: 12px; color: #888; margin-left: 2px; }
        .znl-nav-search { padding: 14px 0; color: #1a1a1a; background: none; border: none; cursor: pointer; display: flex; align-items: center; }

        .znl-breadcrumb { max-width: 1140px; width: 100%; margin: 0 auto 60px; padding: 18px 20px; font-size: 14px; color: #555; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .znl-breadcrumb a { color: #1a3a5c; text-decoration: none; background: #e8ecf0; padding: 5px 14px; border-radius: 5px; font-size: 13px; font-weight: 500; }
        .znl-sep { color: #aaa; font-size: 20px; }

        .znl-content { max-width: 1140px; width: 100%; margin: 0 auto; padding: 0 20px 60px; display: flex; gap: 80px; flex-wrap: wrap; }
        .znl-sidebar { width: 260px; flex-shrink: 0; }
        .znl-sidebar-title { font-size: 22px; font-weight: 700; color: #1a1a1a; padding: 10px 0; border-bottom: 1px solid #005b99; margin-bottom: 6px; }
        .znl-sidebar-nav { list-style: none; }
        .znl-sidebar-nav li { border-bottom: 1px solid #eee; }
        .znl-sidebar-nav a { display: block; padding: 10px 12px; color: #2b2b2b; text-decoration: none; font-size: 16px; }
        .znl-sidebar-nav a.active { font-weight: 700; color: #005b99; }

        .znl-main { flex: 1; min-width: 260px; }
        .znl-main h1 { font-size: 38px; font-weight: 700; color: #1a1a1a; margin: 0 0 20px; line-height: 1.3; }
        .znl-main h2 { font-size: 24px; font-weight: 700; color: #1a1a1a; margin: 30px 0 12px; line-height: 1.3; }
        .znl-main p { font-size: 17px; line-height: 1.5; color: #333; margin: 0 0 14px; }
        .znl-main ul { margin: 0 0 16px 22px; font-size: 16px; line-height: 1.8; color: #333; }
        .znl-main a, .znl-link-btn { color: #005b99; text-decoration: underline; background: none; border: none; padding: 0; font-size: 16px; cursor: pointer; font-family: inherit; display: inline-flex; align-items: center; gap: 5px; }
        .znl-note { background: #f0f6fc; border-left: 4px solid #005b99; padding: 16px 18px; margin: 22px 0; border-radius: 2px; display: flex; flex-direction: column; gap: 10px; }
        .znl-note strong { font-size: 14px; color: #1a1a1a; }
        .znl-note p { margin: 0; font-size: 16px; line-height: 1.6; }

        .znl-footer-wrap { background: #323849; padding: 60px 20px 24px; margin-top: auto; position: relative; overflow: hidden; }
        .znl-footer-wrap::after { content: ''; position: absolute; right: 0; bottom: 0; width: 100%; height: 220px; background: url('/images/zn/aramoana-dark.svg') repeat-x right bottom; background-size: auto 220px; opacity: .45; pointer-events: none; }
        .znl-lookup-in { max-width: 1140px; margin: 0 auto; display: flex; gap: 90px; flex-wrap: wrap; align-items: flex-start; position: relative; z-index: 1; }
        .znl-lookup-box { flex: 0 0 460px; max-width: 100%; }
        .znl-lookup-box h2 { color: #fff; font-size: 40px; font-weight: 700; margin: 0 0 22px; line-height: 1.1; }
        .znl-lookup-form { display: flex; gap: 8px; }
        .znl-lookup-form input { flex: 1; padding: 14px 16px; border: 1.5px solid rgba(255,255,255,.45); border-radius: 4px; font-size: 16px; outline: none; background: rgba(255,255,255,.08); color: #fff; }
        .znl-lookup-form input::placeholder { color: rgba(255,255,255,.6); }
        .znl-lookup-form button { padding: 14px 20px; border: none; border-radius: 4px; background: #0e7ac3; color: #fff; font-weight: 700; cursor: pointer; }
        .znl-flinks { flex: 1; display: flex; gap: 60px; flex-wrap: wrap; }
        .znl-fcol h4 { color: #fff; font-size: 18px; font-weight: 700; margin-bottom: 16px; }
        .znl-fcol a { display: block; color: #fff; font-size: 15px; text-decoration: underline; margin-bottom: 12px; opacity: .9; }

        .znl-brand-in { max-width: 1140px; margin: 56px auto 40px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 20px; position: relative; z-index: 1; }
        .znl-brand-left { display: flex; align-items: center; gap: 20px; }
        .znl-mbie { color: #fff; font-size: 10px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; line-height: 1.5; }
        .znl-mbie small { display: block; font-weight: 400; font-size: 9px; letter-spacing: .04em; }
        .znl-realme { width: 52px; height: 52px; border-radius: 50%; border: 2px solid rgba(255,255,255,.4); overflow: hidden; display: flex; align-items: center; justify-content: center; background: #fff; }
        .znl-realme img { width: 100%; height: 100%; object-fit: cover; }
        .znl-brand-right { text-align: right; }
        .znl-maori-brand { color: #fff; font-size: 22px; font-weight: 700; display: block; line-height: 1.2; }
        .znl-en-brand { color: rgba(255,255,255,.82); font-size: 16px; }

        .znl-bottom-in { max-width: 1140px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; position: relative; z-index: 1; padding-top: 12px; border-top: 1px solid rgba(255,255,255,.15); }
        .znl-blinks { display: flex; gap: 20px; flex-wrap: wrap; }
        .znl-blinks a { color: #fff; font-size: 14px; text-decoration: underline; opacity: .9; }
        .znl-copy { color: rgba(255,255,255,.8); font-size: 14px; }

        @media (max-width: 800px) {
          .znl-content { flex-direction: column; gap: 36px; }
          .znl-sidebar { width: 100%; order: 2; }
          .znl-main { order: 1; }
          .znl-lookup-in { flex-direction: column; gap: 36px; }
          .znl-lookup-box { flex: 1 1 auto; width: 100%; }
          .znl-header-in { flex-direction: column; align-items: flex-start; padding: 14px 0; }
          .znl-breadcrumb { margin-bottom: 24px; }
        }
      `}</style>

      {/* Top Orange Info Bar */}
      <div className="znl-info">
        <div className="znl-info-in">
          <div className="znl-info-icon" aria-hidden="true">
            <svg viewBox="0 0 34.44 34.44" fill="currentColor">
              <path d="M17.22,34.44c9.5,0,17.22-7.72,17.22-17.22S26.72,0,17.22,0,0,7.72,0,17.22s7.73,17.22,17.22,17.22ZM17.22,1.44c8.7,0,15.78,7.08,15.78,15.78s-7.08,15.78-15.78,15.78S1.44,25.92,1.44,17.22,8.52,1.44,17.22,1.44Z" />
              <circle cx="17.22" cy="10.76" r="1.27" />
              <rect x="16.27" y="14.1" width="1.89" height="10.85" rx=".72" ry=".72" />
            </svg>
          </div>
          <div className="znl-info-left">
            <h2>Travel disrupted by the Middle East situation</h2>
            <div className="znl-info-date">ISSUED: MONDAY 02 MAR 2026, 07:10 PM NZDT</div>
          </div>
          <div className="znl-info-right">
            We have established a priority phone line for people to contact us about this specific situation. Call 0508 558 855 (toll free from NZ landlines) or +64 9 914 4100 and press option 7. For information about what options are available to you, check:
            <br />
            <a href="#verify-service">Middle East: advice for temporary visa holders in New Zealand affected by travel disruptions</a>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="znl-header">
        <div className="znl-header-in">
          <a href="#top" style={{ display: "flex", alignItems: "center" }}>
            {NZ_FERN_LOGO}
          </a>
          <div className="znl-actions">
            {user ? (
              <>
                <span style={{ fontSize: 15, color: "#333", fontWeight: 600 }}>
                  Welcome, {user.name}
                </span>
                <button type="button" className="znl-btn-login" onClick={() => onOpenVerify()}>
                  Check Visa
                </button>
                <button type="button" onClick={onLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <a href="#verify-service">Process to apply</a>
                <a href="#verify-service">For employers</a>
                <button type="button" className="znl-btn-login" onClick={onOpenLogin}>
                  Login
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Nav */}
      <nav className="znl-nav">
        <div className="znl-nav-in">
          <div className="znl-nav-links">
            <a href="#verify-service">Visit <span className="znl-maori">Toro</span> <span className="znl-arrow">&#9662;</span></a>
            <a href="#verify-service">Study <span className="znl-maori">Ako</span> <span className="znl-arrow">&#9662;</span></a>
            <a href="#verify-service">Work <span className="znl-maori">Mahi</span> <span className="znl-arrow">&#9662;</span></a>
            <a href="#verify-service">Live <span className="znl-maori">Ora</span> <span className="znl-arrow">&#9662;</span></a>
            <a href="#verify-service">About us <span className="znl-arrow">&#9662;</span></a>
          </div>
          <button type="button" className="znl-nav-search" aria-label="Verify Visa" onClick={() => onOpenVerify()}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Breadcrumb */}
      <div className="znl-breadcrumb" id="verify-service">
        <a href="#top">Home</a><span className="znl-sep">&rsaquo;</span>
        <a href="#verify-service">Process to apply</a><span className="znl-sep">&rsaquo;</span>
        <a href="#verify-service">Once you have a visa</a><span className="znl-sep">&rsaquo;</span>
        <a href="#verify-service">Manage your visa and passport</a><span className="znl-sep">&rsaquo;</span>
        <span>The Visa Verification Service</span>
      </div>

      {/* Content Layout */}
      <div className="znl-content">
        <aside className="znl-sidebar">
          <div className="znl-sidebar-title">Manage your visa and passport</div>
          <ul className="znl-sidebar-nav">
            <li><a href="#verify-service">Using eVisas and visa labels</a></li>
            <li><a href="#verify-service">Get a visa sticker for a passport</a></li>
            <li><a href="#verify-service">Transferring a visa to a new passport</a></li>
            <li><a href="#verify-service">Apply for a transfer or confirmation of a visa</a></li>
            <li><a href="#verify-service">Evidence of New Zealand residence</a></li>
            <li><a href="#verify-service" className="active">The Visa Verification Service</a></li>
            <li><a href="#verify-service">If you cannot get a passport</a></li>
            <li><a href="#verify-service">Passports we do not recognise</a></li>
            <li><a href="#verify-service">New Zealand citizens travelling on a foreign passport</a></li>
            <li><a href="#verify-service">If your passport is lost or stolen</a></li>
            <li><a href="#verify-service">Check or change your visa conditions</a></li>
            <li><a href="#verify-service">Changes to your circumstances</a></li>
          </ul>
        </aside>

        <div className="znl-main">
          <h1>The Visa Verification Service</h1>
          <p>You can check the details of a New Zealand visa using our online Visa Verification Service.</p>

          <p style={{ margin: "20px 0 26px" }}>
            <button
              type="button"
              className="znl-btn-login"
              style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", border: "none" }}
              onClick={() => onOpenVerify()}
            >
              Open Visa Verification Checker &rarr;
            </button>
          </p>

          <h2>About the Visa Verification Service</h2>
          <p>The details of current visa records held by Immigration New Zealand (INZ) can be checked online using the Visa Verification Service. You can view:</p>
          <ul>
            <li>information about a visa</li>
            <li>the personal details of the visa holder, and</li>
            <li>the conditions of the visa &mdash; for example, how long the person can stay in New Zealand, and what they are allowed to do while they are here.</li>
          </ul>

          <h2>Who can use the service</h2>
          <p>Anyone can use the online service to check a New Zealand visa, as long as they have the consent of the visa holder or the person who has the visa, or a lawful purpose.</p>

          <div className="znl-note">
            <strong>Note</strong>
            <p>The Visa Verification Service is provided through the RealMe system. INZ also offers VisaView services specifically for employers and education providers.</p>
            <a href="#verify-service">VisaView for employers</a>
            <a href="#verify-service">Using VisaView to check if someone can study at your organization</a>
          </div>

          <h2>Checking a visa</h2>
          <p>When using the service, you must first provide certain basic details about the visa. This gives you access to more information.</p>
          <p>Before a third party can check a visa, they must have the consent of the visa holder, either verbally or in writing. For example, consent can be given in a visa application form or in an employment contract.</p>

          <div className="znl-note">
            <strong>Confirming visa holder identity</strong>
            <p>You cannot confirm a person&apos;s identity using the Visa Verification Service, only whether the details of a visa match those in our records. If you are a third-party user, we recommend that you ask to see a passport or other reliable identity document, to confirm the identity of the visa holder.</p>
          </div>

          <h2>How to use the Visa Verification Service</h2>
          <p style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
            <button type="button" className="znl-link-btn" onClick={onOpenLogin}>
              Login &nearr;
            </button>
            <button type="button" className="znl-link-btn" onClick={onOpenRegister}>
              Create an account &nearr;
            </button>
            <button type="button" className="znl-link-btn" onClick={() => onOpenVerify()}>
              Check a visa now &rarr;
            </button>
          </p>
          <p style={{ marginTop: 12 }}>Once opened, enter the Passport Number, Visa Number, or NZeTA Reference Number exactly as it appears on the current visa:</p>
          <ul>
            <li>family name</li>
            <li>passport nationality</li>
            <li>current passport number</li>
            <li>date of birth</li>
            <li>gender</li>
            <li>visa start date.</li>
          </ul>

          <h2>What you can see</h2>
          <p>Once you have verified the visa, the following information is made available:</p>
          <ul>
            <li>visa type</li>
            <li>visa start date</li>
            <li>number of entries</li>
            <li>Immigration New Zealand (INZ) client number</li>
            <li>family and given names</li>
            <li>gender</li>
            <li>passport number</li>
            <li>expiry date travel &amp; visa expiry</li>
            <li>passport nationality</li>
            <li>date of birth</li>
            <li>visa conditions</li>
          </ul>

          <h2>Privacy rules</h2>
          <p>As required by the Privacy Act 2020, all personal information must:</p>
          <ul>
            <li>only be used for lawful purposes</li>
            <li>only retained for as long as it is required</li>
            <li>only shared when authorised by the visa holder or in accordance with a lawful purpose</li>
            <li>be securely destroyed when no longer required (electronic and hard copy)</li>
            <li>be stored or shared in a secure manner.</li>
          </ul>

          <h2>Contact us</h2>
          <p>If you have any further questions about the Visa Verification Service, phone us on:</p>
          <ul>
            <li>+64 9 914 1458 from within the Auckland toll-free calling area</li>
            <li>+64 4 910 9915 from Wellington</li>
            <li>0508 INZ 569 from the rest of New Zealand</li>
          </ul>
          <p>For general visa enquiries telephone <a href="#verify-service">0508 967 569</a>.</p>
        </div>
      </div>

      {/* Visa Lookup Footer */}
      <footer className="znl-footer-wrap">
        <div className="znl-lookup-in">
          <div className="znl-lookup-box">
            <h2>Visa lookup</h2>
            <form className="znl-lookup-form" onSubmit={handleFooterLookup}>
              <input
                type="text"
                placeholder="Passport / Visa Number"
                value={footerQuery}
                onChange={(e) => setFooterQuery(e.target.value)}
              />
              <button type="submit">Verify</button>
            </form>
          </div>
          <div className="znl-flinks">
            <div className="znl-fcol">
              <h4>Find and compare visas</h4>
              <a href="#verify-service">Visit</a>
              <a href="#verify-service">Work</a>
              <a href="#verify-service">Study</a>
              <a href="#verify-service">Live</a>
              <a href="#verify-service">All visas</a>
            </div>
            <div className="znl-fcol">
              <h4>Popular information</h4>
              <a href="#verify-service">Contact us</a>
              <a href="#verify-service">Residence</a>
              <a href="#verify-service">Checking your application</a>
              <a href="#verify-service">Applying for a visa</a>
              <a href="#verify-service">Documents and proof</a>
            </div>
          </div>
        </div>

        <div className="znl-brand-in">
          <div className="znl-brand-left">
            <div className="znl-mbie">
              Ministry of Business,
              <br />
              Innovation &amp; Employment
              <small>H&#x12a;kina Whakatutuki</small>
            </div>
            <div className="znl-realme">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/zn/realme-logo.png" alt="RealMe" />
            </div>
          </div>
          <div className="znl-brand-right">
            <span className="znl-maori-brand">Te K&#x101;wanatanga o Aotearoa</span>
            <span className="znl-en-brand">New Zealand Government</span>
          </div>
        </div>

        <div className="znl-bottom-in">
          <div className="znl-blinks">
            <a href="#top">Glossary</a>
            <a href="#top">Accessibility</a>
            <a href="#top">Privacy</a>
            <a href="#top">Terms of use</a>
            <a href="#top">Copyright</a>
            <a href="#top">Cookie preferences</a>
          </div>
          <span className="znl-copy">Crown copyright &copy; {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
