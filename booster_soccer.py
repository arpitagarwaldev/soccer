import pygame
import math
import random
import sys

pygame.init()

class BoosterSoccer:
    def __init__(self):
        self.WIDTH, self.HEIGHT = 800, 600
        self.screen = pygame.display.set_mode((self.WIDTH, self.HEIGHT))
        pygame.display.set_caption("⚽ BOOSTER SOCCER ⚽")
        self.clock = pygame.time.Clock()
        
        self.game_time = 90
        self.score = {'team1': 0, 'team2': 0}
        self.game_running = True
        self.particles = []
        self.goal_effects = []
        
        self.ball = {
            'x': 400, 'y': 300, 'vx': 0, 'vy': 0, 'radius': 12, 'trail': []
        }
        
        self.players = self.create_players()
        self.keys = pygame.key.get_pressed()
        
        self.font_large = pygame.font.Font(None, 56)
        self.font_medium = pygame.font.Font(None, 36)
        self.font_small = pygame.font.Font(None, 24)
        
        self.start_time = pygame.time.get_ticks()
        
    def create_players(self):
        return [
            {'x': 100, 'y': 250, 'team': 1, 'color': (255, 69, 0), 'role': 'player1', 'size': 18, 'glow': (255, 102, 0)},
            {'x': 200, 'y': 200, 'team': 1, 'color': (255, 69, 0), 'role': 'player2', 'size': 18, 'glow': (255, 102, 0)},
            {'x': 200, 'y': 350, 'team': 1, 'color': (255, 69, 0), 'role': 'player3', 'size': 18, 'glow': (255, 102, 0)},
            {'x': 700, 'y': 250, 'team': 2, 'color': (0, 128, 255), 'role': 'defender', 'size': 18, 'glow': (0, 204, 255)},
            {'x': 600, 'y': 300, 'team': 2, 'color': (0, 128, 255), 'role': 'attacker', 'size': 18, 'glow': (0, 204, 255)}
        ]
    
    def update_player(self):
        keys = pygame.key.get_pressed()
        speed = 3
        
        for player in self.players:
            if player['team'] != 1:
                continue
                
            move_x, move_y = 0, 0
            kick = False
            
            if player['role'] == 'player1':
                if keys[pygame.K_w]: move_y = -speed
                if keys[pygame.K_s]: move_y = speed
                if keys[pygame.K_a]: move_x = -speed
                if keys[pygame.K_d]: move_x = speed
                if keys[pygame.K_SPACE]: kick = True
            elif player['role'] == 'player2':
                if keys[pygame.K_i]: move_y = -speed
                if keys[pygame.K_k]: move_y = speed
                if keys[pygame.K_j]: move_x = -speed
                if keys[pygame.K_l]: move_x = speed
                if keys[pygame.K_u]: kick = True
            elif player['role'] == 'player3':
                if keys[pygame.K_UP]: move_y = -speed
                if keys[pygame.K_DOWN]: move_y = speed
                if keys[pygame.K_LEFT]: move_x = -speed
                if keys[pygame.K_RIGHT]: move_x = speed
                if keys[pygame.K_RETURN]: kick = True
            
            player['x'] += move_x
            player['y'] += move_y
            
            player['x'] = max(20, min(780, player['x']))
            player['y'] = max(20, min(580, player['y']))
            
            if kick:
                dx = self.ball['x'] - player['x']
                dy = self.ball['y'] - player['y']
                distance = math.sqrt(dx*dx + dy*dy)
                
                if distance < 30:
                    self.ball['vx'] = dx * 0.3
                    self.ball['vy'] = dy * 0.3
    
    def update_ai(self):
        for player in self.players:
            if player['team'] != 2:
                continue
                
            speed = 2.5
            ball_dx = self.ball['x'] - player['x']
            ball_dy = self.ball['y'] - player['y']
            ball_distance = math.sqrt(ball_dx*ball_dx + ball_dy*ball_dy)
            
            if player['role'] == 'defender':
                target_x = min(650, self.ball['x'] + 100)
                target_y = self.ball['y']
                
                dx = target_x - player['x']
                dy = target_y - player['y']
                distance = math.sqrt(dx*dx + dy*dy)
                
                if distance > 10:
                    player['x'] += (dx / distance) * speed
                    player['y'] += (dy / distance) * speed
            else:
                if ball_distance > 5:
                    player['x'] += (ball_dx / ball_distance) * speed
                    player['y'] += (ball_dy / ball_distance) * speed
            
            player['x'] = max(20, min(780, player['x']))
            player['y'] = max(20, min(580, player['y']))
            
            if ball_distance < 25:
                goal_dx = 0 - self.ball['x']
                goal_dy = 300 - self.ball['y']
                
                self.ball['vx'] += goal_dx * 0.015
                self.ball['vy'] += goal_dy * 0.015
    
    def update_ball(self):
        self.ball['trail'].append((self.ball['x'], self.ball['y']))
        if len(self.ball['trail']) > 8:
            self.ball['trail'].pop(0)
        
        self.ball['x'] += self.ball['vx']
        self.ball['y'] += self.ball['vy']
        
        if abs(self.ball['vx']) > 1 or abs(self.ball['vy']) > 1:
            self.particles.append({
                'x': self.ball['x'] - self.ball['vx'] * 2,
                'y': self.ball['y'] - self.ball['vy'] * 2,
                'vx': (random.random() - 0.5) * 2,
                'vy': (random.random() - 0.5) * 2,
                'life': 20,
                'color': (255, 255, 255)
            })
        
        self.ball['vx'] *= 0.98
        self.ball['vy'] *= 0.98
        
        if self.ball['x'] <= self.ball['radius'] or self.ball['x'] >= 800 - self.ball['radius']:
            self.ball['vx'] *= -0.8
            self.create_bounce_effect(self.ball['x'], self.ball['y'])
        if self.ball['y'] <= self.ball['radius'] or self.ball['y'] >= 600 - self.ball['radius']:
            self.ball['vy'] *= -0.8
            self.create_bounce_effect(self.ball['x'], self.ball['y'])
        
        self.ball['x'] = max(self.ball['radius'], min(800 - self.ball['radius'], self.ball['x']))
        self.ball['y'] = max(self.ball['radius'], min(600 - self.ball['radius'], self.ball['y']))
    
    def check_goals(self):
        if self.ball['x'] <= 0 and 200 < self.ball['y'] < 400:
            self.score['team2'] += 1
            self.create_goal_effect(50, 300, (0, 204, 255))
            self.reset_ball()
        
        if self.ball['x'] >= 800 and 200 < self.ball['y'] < 400:
            self.score['team1'] += 1
            self.create_goal_effect(750, 300, (255, 102, 0))
            self.reset_ball()
    
    def reset_ball(self):
        self.ball['x'] = 400
        self.ball['y'] = 300
        self.ball['vx'] = 0
        self.ball['vy'] = 0
        self.ball['trail'] = []
    
    def create_bounce_effect(self, x, y):
        for _ in range(8):
            self.particles.append({
                'x': x, 'y': y,
                'vx': (random.random() - 0.5) * 6,
                'vy': (random.random() - 0.5) * 6,
                'life': 30,
                'color': (0, 255, 136)
            })
    
    def create_goal_effect(self, x, y, color):
        for _ in range(20):
            self.goal_effects.append({
                'x': x, 'y': y,
                'vx': (random.random() - 0.5) * 10,
                'vy': (random.random() - 0.5) * 10,
                'life': 60,
                'color': color,
                'size': random.random() * 8 + 4
            })
    
    def draw_tiger(self, x, y, player):
        # Glow effect
        glow_surf = pygame.Surface((player['size']*4, player['size']*4), pygame.SRCALPHA)
        pygame.draw.circle(glow_surf, (*player['glow'], 50), (player['size']*2, player['size']*2), player['size']*2)
        self.screen.blit(glow_surf, (x - player['size']*2, y - player['size']*2))
        
        # Tiger body
        pygame.draw.circle(self.screen, player['color'], (int(x), int(y)), player['size'])
        
        # Tiger stripes
        for i in range(3):
            angle = (i * math.pi * 2) / 3
            sx = x + math.cos(angle) * 8
            sy = y + math.sin(angle) * 8
            pygame.draw.circle(self.screen, (0, 0, 0), (int(sx), int(sy)), 4, 2)
        
        # Tiger ears
        pygame.draw.circle(self.screen, player['color'], (int(x-12), int(y-15)), 6)
        pygame.draw.circle(self.screen, player['color'], (int(x+12), int(y-15)), 6)
        
        # Eyes
        pygame.draw.circle(self.screen, (255, 255, 255), (int(x-6), int(y-4)), 3)
        pygame.draw.circle(self.screen, (255, 255, 255), (int(x+6), int(y-4)), 3)
        pygame.draw.circle(self.screen, (255, 0, 0), (int(x-6), int(y-4)), 1)
        pygame.draw.circle(self.screen, (255, 0, 0), (int(x+6), int(y-4)), 1)
    
    def update_particles(self):
        for particle in self.particles[:]:
            particle['x'] += particle['vx']
            particle['y'] += particle['vy']
            particle['life'] -= 1
            particle['vx'] *= 0.98
            particle['vy'] *= 0.98
            
            alpha = max(0, particle['life'] / 30 * 255)
            color = (*particle['color'], int(alpha))
            
            surf = pygame.Surface((4, 4), pygame.SRCALPHA)
            pygame.draw.circle(surf, color, (2, 2), 2)
            self.screen.blit(surf, (particle['x']-2, particle['y']-2))
            
            if particle['life'] <= 0:
                self.particles.remove(particle)
    
    def update_goal_effects(self):
        for effect in self.goal_effects[:]:
            effect['x'] += effect['vx']
            effect['y'] += effect['vy']
            effect['life'] -= 1
            effect['vx'] *= 0.95
            effect['vy'] *= 0.95
            
            alpha = max(0, effect['life'] / 60 * 255)
            size = int(effect['size'] * (effect['life'] / 60))
            
            if size > 0:
                surf = pygame.Surface((size*2, size*2), pygame.SRCALPHA)
                color = (*effect['color'], int(alpha))
                pygame.draw.circle(surf, color, (size, size), size)
                self.screen.blit(surf, (effect['x']-size, effect['y']-size))
            
            if effect['life'] <= 0:
                self.goal_effects.remove(effect)
    
    def render(self):
        # Background gradient
        for y in range(self.HEIGHT):
            color_ratio = y / self.HEIGHT
            r = int(45 + (26 - 45) * color_ratio)
            g = int(90 + (61 - 90) * color_ratio)
            b = int(61 + (38 - 61) * color_ratio)
            pygame.draw.line(self.screen, (r, g, b), (0, y), (self.WIDTH, y))
        
        # Field lines
        pygame.draw.line(self.screen, (0, 255, 136), (400, 0), (400, 600), 3)
        pygame.draw.circle(self.screen, (0, 255, 136), (400, 300), 60, 3)
        
        # Goals
        pygame.draw.rect(self.screen, (0, 255, 136), (0, 200, 60, 200), 3)
        pygame.draw.rect(self.screen, (0, 255, 136), (740, 200, 60, 200), 3)
        
        # Ball trail
        for i, pos in enumerate(self.ball['trail']):
            alpha = (i / len(self.ball['trail'])) * 128
            surf = pygame.Surface((self.ball['radius']*2, self.ball['radius']*2), pygame.SRCALPHA)
            pygame.draw.circle(surf, (255, 255, 255, int(alpha)), (self.ball['radius'], self.ball['radius']), int(self.ball['radius'] * (i / len(self.ball['trail']))))
            self.screen.blit(surf, (pos[0] - self.ball['radius'], pos[1] - self.ball['radius']))
        
        # Particles and effects
        self.update_particles()
        self.update_goal_effects()
        
        # Players
        for player in self.players:
            self.draw_tiger(player['x'], player['y'], player)
        
        # Ball
        glow_surf = pygame.Surface((self.ball['radius']*6, self.ball['radius']*6), pygame.SRCALPHA)
        pygame.draw.circle(glow_surf, (255, 255, 255, 30), (self.ball['radius']*3, self.ball['radius']*3), self.ball['radius']*3)
        self.screen.blit(glow_surf, (self.ball['x'] - self.ball['radius']*3, self.ball['y'] - self.ball['radius']*3))
        
        pygame.draw.circle(self.screen, (255, 255, 255), (int(self.ball['x']), int(self.ball['y'])), self.ball['radius'])
        pygame.draw.circle(self.screen, (0, 0, 0), (int(self.ball['x']), int(self.ball['y'])), int(self.ball['radius']*0.6), 2)
        pygame.draw.line(self.screen, (0, 0, 0), (self.ball['x']-self.ball['radius']*0.6, self.ball['y']), (self.ball['x']+self.ball['radius']*0.6, self.ball['y']), 2)
        pygame.draw.line(self.screen, (0, 0, 0), (self.ball['x'], self.ball['y']-self.ball['radius']*0.6), (self.ball['x'], self.ball['y']+self.ball['radius']*0.6), 2)
        
        # UI
        timer_text = self.font_medium.render(f"⏱️ Time: {self.game_time}s", True, (0, 255, 136))
        score_text = self.font_medium.render(f"🏆 Score: {self.score['team1']}-{self.score['team2']}", True, (0, 255, 136))
        title_text = self.font_large.render("⚽ BOOSTER SOCCER ⚽", True, (0, 255, 136))
        
        self.screen.blit(title_text, (self.WIDTH//2 - title_text.get_width()//2, 10))
        self.screen.blit(timer_text, (self.WIDTH//2 - timer_text.get_width()//2, 60))
        self.screen.blit(score_text, (self.WIDTH//2 - score_text.get_width()//2, 90))
        
        controls_text = self.font_small.render("P1: WASD+Space | P2: IJKL+U | P3: Arrows+Enter", True, (0, 255, 136))
        self.screen.blit(controls_text, (self.WIDTH//2 - controls_text.get_width()//2, self.HEIGHT - 30))
    
    def end_game(self):
        overlay = pygame.Surface((self.WIDTH, self.HEIGHT), pygame.SRCALPHA)
        overlay.fill((0, 0, 0, 200))
        self.screen.blit(overlay, (0, 0))
        
        game_over_text = self.font_large.render("⚡ GAME OVER! ⚡", True, (0, 255, 136))
        
        if self.score['team1'] > self.score['team2']:
            winner_text = self.font_medium.render("🔥 Orange Tigers Win! 🔥", True, (255, 102, 0))
        elif self.score['team2'] > self.score['team1']:
            winner_text = self.font_medium.render("❄️ Blue Tigers Win! ❄️", True, (0, 204, 255))
        else:
            winner_text = self.font_medium.render("🤝 Epic Tie Game! 🤝", True, (255, 255, 255))
        
        final_score_text = self.font_medium.render(f"🏆 Final Score: {self.score['team1']} - {self.score['team2']} 🏆", True, (255, 255, 255))
        restart_text = self.font_small.render("🔄 Press R to restart or ESC to quit 🔄", True, (255, 255, 255))
        
        self.screen.blit(game_over_text, (self.WIDTH//2 - game_over_text.get_width()//2, 200))
        self.screen.blit(winner_text, (self.WIDTH//2 - winner_text.get_width()//2, 280))
        self.screen.blit(final_score_text, (self.WIDTH//2 - final_score_text.get_width()//2, 350))
        self.screen.blit(restart_text, (self.WIDTH//2 - restart_text.get_width()//2, 420))
    
    def run(self):
        running = True
        
        while running:
            dt = self.clock.tick(60)
            
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                elif event.type == pygame.KEYDOWN:
                    if not self.game_running:
                        if event.key == pygame.K_r:
                            self.__init__()
                        elif event.key == pygame.K_ESCAPE:
                            running = False
            
            if self.game_running:
                # Update timer
                elapsed = (pygame.time.get_ticks() - self.start_time) // 1000
                self.game_time = max(0, 90 - elapsed)
                
                if self.game_time <= 0:
                    self.game_running = False
                
                # Update game
                self.update_player()
                self.update_ai()
                self.update_ball()
                self.check_goals()
            
            # Render
            self.render()
            
            if not self.game_running:
                self.end_game()
            
            pygame.display.flip()
        
        pygame.quit()
        sys.exit()

if __name__ == "__main__":
    game = BoosterSoccer()
    game.run()